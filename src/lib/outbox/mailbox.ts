import { randomUUID } from "node:crypto";
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import nodemailer from "nodemailer";
import type { Arrived } from "./copy";
import type { Incoming, Letter } from "./rules";

export type MailSettings = { user: string; password: string; name: string; smtp: { host: string; port: number }; imap: { host: string; port: number }; plain: boolean };

/** The mailbox password lives only in the hosting settings. Null until it's there. */
export function mailSettings(env: NodeJS.ProcessEnv = process.env): MailSettings | null {
  const password = env.MAYA_MAIL_PASSWORD?.trim();
  if (!password) return null;
  return {
    user: env.MAYA_MAIL_USER?.trim() || "maya@nearsited.io",
    password,
    name: "Maya, NearSited Labs",
    smtp: { host: env.MAYA_SMTP_HOST?.trim() || "smtp.larksuite.com", port: Number(env.MAYA_SMTP_PORT) || 465 },
    imap: { host: env.MAYA_IMAP_HOST?.trim() || "imap.larksuite.com", port: Number(env.MAYA_IMAP_PORT) || 993 },
    // Only for the stand-in server on a laptop. Never on a real host.
    plain: env.MAYA_MAIL_PLAIN === "1" && !env.VERCEL,
  };
}

export type Outcome =
  | { ok: true; messageId: string }
  /** "refused": this one didn't go. "down": nothing will go, so stop. "unsure": it may have gone, so never try again by itself. */
  | { ok: false; kind: "refused" | "down" | "unsure"; reason: string };

export type Post = Pick<Letter, "to" | "subject" | "text"> & { answers?: { id: string; about: string[] } };
export async function sendLetter(l: Post, set: MailSettings): Promise<Outcome> {
  const messageId = `<${randomUUID()}@${set.user.split("@")[1]}>`;
  const post = nodemailer.createTransport({
    host: set.smtp.host, port: set.smtp.port, secure: !set.plain && set.smtp.port === 465, requireTLS: !set.plain && set.smtp.port !== 465, ignoreTLS: set.plain,
    auth: { user: set.user, pass: set.password }, connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 25_000,
  });
  try {
    await post.sendMail({
      from: { name: set.name, address: set.user }, to: l.to, subject: l.subject, text: l.text, messageId,
      ...(l.answers ? { inReplyTo: l.answers.id, references: [...l.answers.about, l.answers.id] } : { headers: { "List-Unsubscribe": `<mailto:${set.user}?subject=no>` } }),
    });
    return { ok: true, messageId };
  } catch (error) {
    const e = error as { code?: string; command?: string; responseCode?: number; message?: string };
    console.error("[OUTBOX] Send failed:", { code: e.code, command: e.command, responseCode: e.responseCode });
    if (e.code === "EAUTH") return { ok: false, kind: "down", reason: "The mailbox didn't accept the password." };
    if (e.responseCode) {
      if (e.code === "EENVELOPE" && e.responseCode >= 500) return { ok: false, kind: "refused", reason: "The mail server refused this address." };
      return { ok: false, kind: "down", reason: `The mail server said no (code ${e.responseCode}).` };
    }
    if (e.command === "CONN" || e.code === "EDNS" || e.code === "ECONNECTION" || e.code === "ENOTFOUND") return { ok: false, kind: "down", reason: "Couldn't reach the mail server." };
    return { ok: false, kind: "unsure", reason: "The connection dropped while sending. Look in Maya's Sent folder." };
  } finally { post.close(); }
}

/** The mailbox answered, but not to this password. */
export const wrongPassword = (error: unknown) => Boolean((error as { authenticationFailed?: boolean } | null)?.authenticationFailed);

const AWAY = /^(automatic reply|auto(matic)?[- ]?(reply|response)|out of office)/i;
const FAILURE = /mailer-daemon|postmaster|mail delivery|undeliver|delivery (status|failure|has failed)|returned mail/i;

function openBox(set: MailSettings) {
  const box = new ImapFlow({
    host: set.imap.host, port: set.imap.port, secure: !set.plain, auth: { user: set.user, pass: set.password },
    logger: false, connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 25_000, ...(set.plain ? { doSTARTTLS: false } : {}),
  });
  box.on("error", () => { /* the awaited call reports it */ });
  return box;
}

/** The inbox, then the spam folder if there is one. A spam folder that can't be read never stops the inbox. */
async function eachFolder(box: ImapFlow, read: (spam: boolean) => Promise<void>): Promise<void> {
  await box.mailboxOpen("INBOX", { readOnly: true });
  await read(false);
  try {
    const junk = (await box.list()).find((f) => f.specialUse === "\\Junk" || /^(spam|junk)( e-?mail)?$/i.test(f.name));
    if (!junk) return;
    await box.mailboxOpen(junk.path, { readOnly: true });
    await read(true);
  } catch (error) { console.warn("[OUTBOX] Spam folder not read:", error instanceof Error ? error.message : error); }
}

/** The same mail with its words, for the owner's copy. Read only too. */
export async function readFull(since: number, set: MailSettings): Promise<Arrived[]> {
  const box = openBox(set), out: Arrived[] = [];
  try {
    await box.connect();
    await eachFolder(box, async (spam) => {
      const ids = ((await box.search({ since: new Date(since - 86_400_000) }, { uid: true })) || []).slice(spam ? -50 : -200);
      if (!ids.length) return;
      for await (const m of box.fetch(ids, { internalDate: true, source: { start: 0, maxLength: 400_000 } }, { uid: true })) {
        const raw = m.source ?? Buffer.alloc(0), mail = await simpleParser(raw, { skipImageLinks: true }), from = mail.from?.value[0];
        const failed = /^(mailer-daemon|postmaster)@/i.test(from?.address ?? "") || FAILURE.test(`${from?.name ?? ""} ${mail.subject ?? ""}`);
        const refs = [mail.inReplyTo ?? "", ...[mail.references ?? []].flat()].join(" ").match(/<[^<>\s]+>/g) ?? [], replyTo = mail.replyTo?.value[0]?.address ?? "";
        const auto = String(mail.headers.get("auto-submitted") ?? "no"), bulk = String(mail.headers.get("precedence") ?? "");
        out.push({
          about: [...new Set(refs)].slice(-20), replyTo,
          automatic: !/^no\b/i.test(auto) || /auto_reply|bulk|junk|list/i.test(bulk) || mail.headers.has("x-autoreply") || mail.headers.has("list") || AWAY.test(mail.subject ?? ""),
          id: mail.messageId ?? "", from: from?.address ?? "", name: from?.name ?? "", subject: mail.subject ?? "", text: mail.text ?? "",
          at: new Date(m.internalDate ?? mail.date ?? Date.now()).getTime(), files: mail.attachments.map((f) => f.filename ?? "").filter(Boolean), ...(failed ? { failure: raw.toString("utf8") } : {}), ...(spam ? { spam } : {}),
        });
      }
    });
    return out;
  } finally { try { await box.logout(); } catch { box.close(); } }
}

/** Everything that arrived since a moment. Read only: nothing is marked as read, moved or deleted. */
export async function readInbox(since: number, set: MailSettings): Promise<Incoming[]> {
  const box = openBox(set);
  const out: Incoming[] = [];
  try {
    await box.connect();
    await eachFolder(box, async (spam) => {
      const found = await box.search({ since: new Date(since - 86_400_000) }, { uid: true });
      const ids = (found || []).slice(spam ? -50 : -300);
      if (!ids.length) return;
      const failed: { uid: number; index: number }[] = [];
      for await (const m of box.fetch(ids, { envelope: true, internalDate: true, headers: ["references", "auto-submitted", "x-autoreply", "x-auto-response-suppress", "precedence"] }, { uid: true })) {
        const from = m.envelope?.from?.[0], head = (m.headers?.toString("utf8") ?? "").replace(/\r?\n[ \t]+/g, " "), subject = m.envelope?.subject ?? "";
        const about = `${m.envelope?.inReplyTo ?? ""} ${/^references:(.*)$/im.exec(head)?.[1] ?? ""}`.match(/<[^<>\s]+>/g) ?? [];
        const item: Incoming = {
          from: from?.address ?? "", subject, about, at: new Date(m.internalDate ?? m.envelope?.date ?? Date.now()).getTime(),
          automatic: /^auto-submitted:\s*(?!no\b)\S/im.test(head) || /^x-autoreply:/im.test(head) || /^precedence:\s*(auto_reply|bulk|junk)/im.test(head) || AWAY.test(subject),
        };
        if (/^(mailer-daemon|postmaster)@/i.test(item.from) || (FAILURE.test(`${from?.name ?? ""} ${subject}`) && item.automatic)) failed.push({ uid: m.uid, index: out.length });
        out.push(item);
      }
      for (const f of failed) {
        const m = await box.fetchOne(String(f.uid), { source: { start: 0, maxLength: 60_000 } }, { uid: true });
        const raw = m ? m.source?.toString("utf8") ?? "" : "";
        // "Delayed, still trying" is not a failure.
        if (/^action:\s*(delayed|delivered|relayed|expanded)/im.test(raw)) { out[f.index].automatic = true; out[f.index].from = ""; }
        else out[f.index].failure = raw;
      }
    });
    return out;
  } finally { try { await box.logout(); } catch { box.close(); } }
}
