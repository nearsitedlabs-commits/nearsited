import type { Metadata, Viewport } from "next";
import { HomePage } from "@/components/site/HomePage";

const title = "NearSited Labs: admin automation for training centres in the UK";
const description = "One system for training centres in the UK. It answers enquiries, follows up, enrols students, chases fees and runs class reminders. Take all of it, or only the parts you need.";

export const viewport: Viewport = { themeColor: "#dfe5fb" };
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://nearsited.io/uk", languages: { "en-AE": "https://nearsited.io", "en-GB": "https://nearsited.io/uk", "x-default": "https://nearsited.io" } },
  openGraph: { title, description, url: "https://nearsited.io/uk", siteName: "NearSited Labs", locale: "en_GB", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description },
};

export default function UkHome() {
  return <HomePage region="uk" />;
}
