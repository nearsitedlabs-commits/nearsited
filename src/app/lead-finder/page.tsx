import type { Metadata } from "next";
import LandingPageClient from "@/components/landing/LandingPageClient";

/** The paused lead-finder product. Kept so it can be brought back; hidden from search. */
export const metadata: Metadata = {
  title: "NearSited lead finder (paused)",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://nearsited.io/lead-finder" },
};

export default function LeadFinderPage() {
  return (
    <>
      {/* Switzer is only used by this old landing page. */}
      <link rel="stylesheet" precedence="default" href="https://api.fontshare.com/v2/css?f[]=switzer@400,500,600,700&display=swap" />
      <LandingPageClient />
    </>
  );
}
