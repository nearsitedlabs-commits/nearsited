import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { CONTACT } from "@/components/site/content";
import { readLink } from "@/components/site/example";
import { ExampleChat } from "@/components/site/ExampleChat";
import { Mark } from "@/components/site/Sections";
import { SiteShell } from "@/components/site/SiteShell";
import shared from "@/components/site/site.module.css";
import s from "@/components/site/example.module.css";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export const metadata: Metadata = {
  title: "A short example | NearSited Labs",
  description: "Tap through a sample course enquiry and see what your counsellor gets.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://nearsited.io/example" },
  openGraph: { title: "A short example from NearSited Labs", description: "Tap through a sample course enquiry and see what your counsellor gets.", url: "https://nearsited.io/example", siteName: "NearSited Labs", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
};

export default async function ExamplePage({ searchParams }: Props) {
  const { name, course, named } = readLink(await searchParams);
  const message = named ? `Hi Adin, we tried the example for ${name}. Can we talk?` : "Hi Adin, we tried the example. Can we talk?";
  return (
    <SiteShell>
      <main>
        <header className={shared.header}><Link href="/" className={shared.brand}><Mark />NearSited Labs</Link></header>
        <div className={s.intro}>
          <h1>{named ? `A course enquiry at ${name}` : "A course enquiry at your institute"}</h1>
          <p>This is a scripted sample, so the student, fee and dates are made up. The real one would use yours.</p>
        </div>
        <ExampleChat name={name} course={course} />
        <section className={s.needs} aria-labelledby="needs-title">
          <h2 id="needs-title">What we’d need from you</h2>
          <ul>
            <li><b>Your courses, fees and dates</b>A spreadsheet or a photo of your price list is fine.</li>
            <li><b>The WhatsApp number students use</b>We check whether it can stay as it is before you pay anything.</li>
            <li><b>One person to test it</b>They try to break it before it talks to a real student.</li>
          </ul>
          <a className={shared.button} href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">Talk to Adin on WhatsApp</a>
        </section>
      </main>
      <footer className={s.end}>
        {named && <p>Made by NearSited Labs to show {name} an idea. We don’t work with them yet.</p>}
        <p><Link href="/">See how we work</Link></p>
      </footer>
    </SiteShell>
  );
}
