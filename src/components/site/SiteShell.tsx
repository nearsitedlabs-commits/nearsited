import localFont from "next/font/local";
import s from "./site.module.css";

const gothic = localFont({ src: "../../fonts/special-gothic.woff2", weight: "400 700", variable: "--font-gothic", display: "swap" });
const condensed = localFont({ src: "../../fonts/special-gothic-condensed.woff2", weight: "400", variable: "--font-condensed", display: "swap" });
const hand = localFont({ src: "../../fonts/gochi-hand.woff2", weight: "400", variable: "--font-hand", display: "swap" });

/** Fonts and colours shared by every public NearSited Labs page. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return <div className={`${s.site} ${gothic.variable} ${condensed.variable} ${hand.variable}`}>{children}</div>;
}
