import type { Metadata, Viewport } from "next";
import { INSTITUTES } from "@/components/site/content";
import { NichePage } from "@/components/site/NichePage";

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export const metadata: Metadata = {
  ...INSTITUTES.meta,
  alternates: { canonical: "https://nearsited.io/training-institutes" },
  openGraph: { ...INSTITUTES.meta, url: "https://nearsited.io/training-institutes", siteName: "NearSited Labs", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", ...INSTITUTES.meta },
};

export default function InstitutesPage() {
  return <NichePage niche={INSTITUTES} />;
}
