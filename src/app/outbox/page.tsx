import type { Metadata, Viewport } from "next";
import { Outbox } from "@/components/site/outbox/Outbox";
import { Mark } from "@/components/site/Sections";
import { SiteShell } from "@/components/site/SiteShell";
import shared from "@/components/site/site.module.css";

export const viewport: Viewport = { themeColor: "#dfe5fb" };
export const metadata: Metadata = { title: "Outbox | NearSited Labs", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Private. The control app opens it with the day's emails and the key after the #, which browsers never send to the server. */
export default function OutboxPage() {
  return (
    <SiteShell>
      <header className={shared.header}><span className={shared.brand}><Mark />Maya’s outbox</span></header>
      <Outbox />
    </SiteShell>
  );
}
