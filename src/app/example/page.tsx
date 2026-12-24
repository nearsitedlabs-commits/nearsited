import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { CONTACT } from "@/components/site/content";
import { readLink } from "@/components/site/example";
import { Example } from "@/components/site/Example";
import { Mark } from "@/components/site/Sections";
import { SiteShell } from "@/components/site/SiteShell";
import { Worth } from "@/components/site/Worth";
import shared from "@/components/site/site.module.css";
import s from "@/components/site/example.module.css";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export const metadata: Metadata = {
  title: "A short example | NearSited Labs",
  description: "See how old course enquiries get asked again, and what lands on your desk.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://nearsited.io/example" },
  openGraph: { title: "A short example from NearSited Labs", description: "See how old course enquiries get asked again, and what lands on your desk.", url: "https://nearsited.io/example", siteName: "NearSited Labs", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
};

export default async function ExamplePage({ searchParams }: Props) {
  const { name, course, named } = readLink(await searchParams);
  const message = named ? `Hi Adin, we tried the example for ${name}. Can we talk?` : "Hi Adin, we tried the example. Can we talk?";
  return (
    <SiteShell>
      <main>
        <header className={shared.header}><Link href="/" className={shared.brand}><Mark />NearSited Labs</Link></header>
        <div className={s.intro}>
          <h1>{named ? `What ${name} could do with old enquiries` : "What you could do with old enquiries"}</h1>
          <p>Some people ask about a course and never join. Here’s how the system goes back to them. The people, fees and dates are all made up.</p>
        </div>
        <Example name={name} course={course} />
        <Worth name={named ? name : undefined} />
        <section className={s.needs} aria-labelledby="needs-title">
          <h2 id="needs-title">What we’d need from you</h2>
          <ul>
            <li><b>Your old enquiries</b>People who asked you about a course. A spreadsheet, a phone or a notebook is fine.</li>
            <li><b>Your courses, fees and dates</b>A spreadsheet or a photo of your price list is fine.</li>
            <li><b>The WhatsApp number students use</b>We check whether it can stay as it is before you pay anything.</li>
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
