import type { Metadata } from "next";
import Link from "next/link";
import { Plain } from "@/components/site/Plain";
import shared from "@/components/site/site.module.css";

export const metadata: Metadata = {
  title: "Page not found | NearSited Labs",
  description: "This page doesn’t exist.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Plain title="This page isn’t here">
      <p>The link may be old or mistyped.</p>
      <p><Link href="/" data-button className={shared.button}>Go to the home page</Link></p>
    </Plain>
  );
}
