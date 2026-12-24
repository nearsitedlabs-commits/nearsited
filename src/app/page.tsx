import type { Viewport } from "next";
import localFont from "next/font/local";
import { NightDesk } from "@/components/site/NightDesk";
import { Duties, Footer, Header, Intro, Questions, Start } from "@/components/site/Sections";
import { ThreeCopies } from "@/components/site/ThreeCopies";
import s from "@/components/site/site.module.css";

const gothic = localFont({ src: "../fonts/special-gothic.woff2", weight: "400 700", variable: "--font-gothic", display: "swap" });
const condensed = localFont({ src: "../fonts/special-gothic-condensed.woff2", weight: "400", variable: "--font-condensed", display: "swap" });
const hand = localFont({ src: "../fonts/gochi-hand.woff2", weight: "400", variable: "--font-hand", display: "swap" });

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export default function Home() {
  return (
    <div className={`${s.site} ${gothic.variable} ${condensed.variable} ${hand.variable}`}>
      <main>
      <NightDesk>
        <Header />
        <Intro />
      </NightDesk>
        <ThreeCopies />
        <Duties />
        <Start />
        <Questions />
      </main>
      <Footer />
    </div>
  );
}
