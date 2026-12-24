import type { Metadata, Viewport } from "next";
import { CLINICS } from "@/components/site/content";
import { NichePage } from "@/components/site/NichePage";

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export const metadata: Metadata = {
  ...CLINICS.meta,
  alternates: { canonical: "https://nearsited.io/clinics" },
  openGraph: { ...CLINICS.meta, url: "https://nearsited.io/clinics", siteName: "NearSited Labs", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", ...CLINICS.meta },
};

export default function ClinicsPage() {
  return <NichePage niche={CLINICS} />;
}
