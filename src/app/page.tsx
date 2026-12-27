import type { Metadata, Viewport } from "next";
import { HomePage } from "@/components/site/HomePage";

export const viewport: Viewport = { themeColor: "#dfe5fb" };
export const metadata: Metadata = { alternates: { canonical: "https://nearsited.io", languages: { "en-AE": "https://nearsited.io", "en-GB": "https://nearsited.io/uk", "x-default": "https://nearsited.io" } } };

/** Visitors in the UK are sent to /uk by next.config.ts. */
export default function Home() {
  return <HomePage region="ae" />;
}
