import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { CONTACT } from "@/components/site/content";
import { Plain } from "@/components/site/Plain";

export const viewport: Viewport = { themeColor: "#dfe5fb" };
export const metadata: Metadata = {
  title: "Privacy | NearSited Labs",
  description: "What NearSited Labs does with your details, in plain words.",
  alternates: { canonical: "https://nearsited.io/privacy" },
  openGraph: { title: "Privacy | NearSited Labs", description: "What NearSited Labs does with your details, in plain words.", url: "https://nearsited.io/privacy", siteName: "NearSited Labs", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
};

export default function PrivacyPage() {
  return (
    <Plain title="Privacy" updated="27 December 2026">
      <h2>If you write to us</h2>
      <p>We get your contact details and what you write. We use them to answer you and to do the work you ask for. We don’t sell them.</p>
      <h2>If we wrote to you first</h2>
      <p>We took your work contact details from your website, your Google listing, a job ad or a business directory. Reply “no” and we won’t contact you again. If you ask, we’ll delete your details too.</p>
      <p>Emails signed “Maya” are drafted with AI help. A person reads and approves each one before it’s sent. We keep a note of when we wrote to you and whether you replied, so we don’t bother you twice.</p>
      <h2>On this website</h2>
      <p>There are no accounts and no advertising or tracking cookies on the pages about our work. What you tap on the example page stays in your browser.</p>
      <p>On the demo page, what you type goes to our server and to an AI by OpenAI, through Vercel. It works out what you mean. We don’t save it, and we only allow AI companies that don’t train on it. Still, please don’t type real people’s details there.</p>
      <h2>If we build something for you</h2>
      <p>Your students’ details belong to you. Before we start, a written agreement says what the system stores, where, who can see it, and how it’s deleted when you leave.</p>
      <h2>Who helps us run this</h2>
      <ul>
        <li><b>Vercel</b>Hosts this website, passes demo messages to the AI, and keeps short technical logs of visits.</li>
        <li><b>WhatsApp, Lark and Gmail</b>Carry and keep the messages between us.</li>
        <li><b>Claude, by Anthropic</b>Helps draft our answers to emails.</li>
        <li><b>OpenAI</b>Reads what’s typed on the demo page.</li>
      </ul>
      <h2>Your choice</h2>
      <p>To see, correct or delete what we have about you, email <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>
      <p>Did you use our older app, the NearSited lead finder? It has <Link href="/lead-finder/privacy">its own policy</Link>.</p>
    </Plain>
  );
}
