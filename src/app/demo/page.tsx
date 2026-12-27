import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Demo } from "@/components/site/demo/Demo";
import { readLink } from "@/components/site/example";
import { Mark } from "@/components/site/Sections";
import { HOME, regionFrom } from "@/components/site/region";
import { SiteShell } from "@/components/site/SiteShell";
import shared from "@/components/site/site.module.css";
import example from "@/components/site/example.module.css";
import { LIMITS, SAMPLE, UK_SAMPLE } from "@/lib/desk/institute";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const viewport: Viewport = { themeColor: "#dfe5fb" };
export const metadata: Metadata = {
  title: "Try the system | NearSited Labs",
  description: "Write to it as a student, and see what the team gets.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://nearsited.io/demo" },
  openGraph: { title: "Try the system | NearSited Labs", description: "Write to it as a student, and see what the team gets.", url: "https://nearsited.io/demo", siteName: "NearSited Labs", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
};

/** /demo?for=<institute>&course=<course>&fee=<AED>. The same engine that will answer on WhatsApp, with made-up students. */
export default async function DemoPage({ searchParams }: Props) {
  const params = await searchParams;
  const region = regionFrom(params.in, (await headers()).get("x-vercel-ip-country"));
  const sample = region === "uk" ? UK_SAMPLE : SAMPLE;
  const link = readLink(params);
  const fee = Math.min(Math.max(parseInt(typeof params.fee === "string" ? params.fee : "", 10) || (region === "uk" ? 350 : 1400), 1), LIMITS.fee);
  const own = typeof params.course === "string" && params.course.trim() ? [{ name: link.course[0].toUpperCase() + link.course.slice(1), fee }] : [];
  const courses = [...own, ...sample.courses.map(({ name, fee: f }) => ({ name, fee: f }))].filter((c, i, all) => all.findIndex((x) => x.name.toLowerCase() === c.name.toLowerCase()) === i).slice(0, own.length ? 1 : LIMITS.courses);
  return (
    <SiteShell>
      <main>
        <header className={shared.header}><Link href={HOME[region]} className={shared.brand}><Mark />NearSited Labs</Link></header>
        <div className={example.intro}>
          <h1>Write to it like a student would</h1>
          <p>This one really works. Ask about a course, go quiet, ask for a discount or complain, then see what the team gets.</p>
        </div>
        <Demo start={{ name: link.named ? link.name : sample.name, courses, region }} />
      </main>
      <footer className={example.end}>
        {link.named && <p>Made by NearSited Labs to show {link.name} an idea. We don’t work with them yet.</p>}
        <p><Link href={HOME[region]}>See how we work</Link></p>
      </footer>
    </SiteShell>
  );
}
