import type { Viewport } from "next";
import { HOME_TASKS } from "@/components/site/content";
import { JobPicker } from "@/components/site/JobPicker";
import { Built, Doors, Duties, Footer, Header, Intro, Questions, Start, Team } from "@/components/site/Sections";
import { SiteShell } from "@/components/site/SiteShell";
import { MondayList } from "@/components/site/MondayList";
import hero from "@/components/site/monday.module.css";

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export default function Home() {
  return (
    <SiteShell>
      <main>
        <Header />
        <div className={hero.hero}>
          <Intro
            title={["Hand us the work", "your team keeps repeating."]}
            text="We automate enquiries, bookings, quotes, invoices and reports for small businesses in Dubai. Your people keep the parts that need a person."
          />
          <MondayList />
        </div>
        <JobPicker tasks={HOME_TASKS} title="Which job eats the most time?" note="Sample names, prices and dates. Yours would use your own." />
        <Doors />
        <Duties />
        <Team />
        <Built />
        <Start />
        <Questions />
      </main>
      <Footer />
    </SiteShell>
  );
}
