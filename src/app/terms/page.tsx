import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { CONTACT } from "@/components/site/content";
import { Plain } from "@/components/site/Plain";

export const viewport: Viewport = { themeColor: "#dfe5fb" };
export const metadata: Metadata = {
  title: "Terms | NearSited Labs",
  description: "How working with NearSited Labs works, in plain words.",
  alternates: { canonical: "https://nearsited.io/terms" },
  openGraph: { title: "Terms | NearSited Labs", description: "How working with NearSited Labs works, in plain words.", url: "https://nearsited.io/terms", siteName: "NearSited Labs", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
};

export default function TermsPage() {
  return (
    <Plain title="Terms" updated="25 December 2026">
      <h2>If you hire us</h2>
      <p>You get a written agreement before you pay anything. It says which parts we build, the fixed price, the monthly fee, what “working” means and when the refund applies. If it says something different from this website, the agreement is the one that counts.</p>
      <h2>What we ask from you</h2>
      <p>Your real courses, fees and dates, one person to test the system, and permission to connect the tools you already use. The answers it gives students come from what you give us, so please tell us when something changes.</p>
      <h2>Costs from other companies</h2>
      <p>Meta charges for some WhatsApp messages, and payment companies take a fee on each payment. Those go to them, not to us. We tell you about them before you decide.</p>
      <h2>The examples on this website</h2>
      <p>The people, fees, dates and numbers are made up, and they aren’t a promise of results. The demo is for trying out. Please don’t rely on its answers or type real people’s details.</p>
      <h2>Questions</h2>
      <p>Email <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>
      <p>Did you use our older app, the NearSited lead finder? It has <Link href="/lead-finder/terms">its own terms</Link>.</p>
    </Plain>
  );
}
