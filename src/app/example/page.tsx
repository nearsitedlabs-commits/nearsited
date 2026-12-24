import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { readLink } from "@/components/site/example";
import { Example } from "@/components/site/Example";
import { Mark } from "@/components/site/Sections";
import { SiteShell } from "@/components/site/SiteShell";
import { Parts } from "@/components/site/Parts";
import shared from "@/components/site/site.module.css";
import s from "@/components/site/example.module.css";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export const metadata: Metadata = {
  title: "A short example | NearSited Labs",
  description: "Play a student from first message to next course, and see what your team gets.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://nearsited.io/example" },
  openGraph: { title: "A short example from NearSited Labs", description: "Play a student from first message to next course, and see what your team gets.", url: "https://nearsited.io/example", siteName: "NearSited Labs", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
};

export default async function ExamplePage({ searchParams }: Props) {
  const { name, course, named } = readLink(await searchParams);
  const message = named ? `Hi Adin, we tried the example for ${name}.` : "Hi Adin, we tried the example.";
  const demo = named ? `/demo?${new URLSearchParams({ for: name, course })}` : "/demo";
  return (
    <SiteShell>
      <main>
        <header className={shared.header}><Link href="/" className={shared.brand}><Mark />NearSited Labs</Link></header>
        <div className={s.intro}>
          <h1>{named ? `One student at ${name}, from first message to next course` : "One student, from first message to next course"}</h1>
          <p>You play the student. Watch what your team gets, and what happens without them. The people, fees and dates are all made up.</p>
        </div>
        <Example name={name} course={course} />
        <section className={s.tryit} aria-labelledby="try-title">
          <h2 id="try-title">Now ask it your own questions</h2>
          <p>This page follows a script. The working version answers whatever you type.</p>
          <Link className={shared.button} href={demo}>Try the working version</Link>
        </section>
        <Parts title={named ? `Which parts would help ${name}?` : "Which parts would help you?"} intro={message} />
        <section className={s.needs} aria-labelledby="needs-title">
          <h2 id="needs-title">What we’d need from you</h2>
          <ul>
            <li><b>Your courses, fees and dates</b>A spreadsheet or a photo of your price list is fine.</li>
            <li><b>The WhatsApp number students use</b>We check whether it can stay as it is before you pay anything.</li>
            <li><b>One person to test it</b>They try to break it before it talks to a real student.</li>
          </ul>
        </section>
      </main>
      <footer className={s.end}>
        {named && <p>Made by NearSited Labs to show {name} an idea. We don’t work with them yet.</p>}
        <p><Link href="/">See how we work</Link></p>
      </footer>
    </SiteShell>
  );
}
