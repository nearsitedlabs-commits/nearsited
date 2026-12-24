import type { Viewport } from "next";
import { NIGHT, TASKS } from "@/components/site/content";
import { JobPicker } from "@/components/site/JobPicker";
import { MondayList } from "@/components/site/MondayList";
import { NightDesk } from "@/components/site/NightDesk";
import { Built, Duties, Footer, Header, Intro, Questions, Start, Team } from "@/components/site/Sections";
import { SiteShell } from "@/components/site/SiteShell";
import hero from "@/components/site/monday.module.css";

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export default function Home() {
  return (
    <SiteShell>
      <main>
        <Header />
        <div className={hero.hero}>
          <Intro
            title={["We chase the enquiries.", "You teach the students."]}
            text="We set up WhatsApp and email follow-up for training institutes in Dubai. Fees, dates and reminders go out on time, and your counsellors talk to people who are ready."
          />
          <MondayList />
        </div>
        <JobPicker tasks={TASKS} title="Which job eats the most time?" note="Sample names, fees and dates. Yours would use your own." />
        <NightDesk
          title="Your counsellors go home. Your students keep asking."
          messages={NIGHT}
          label="One night at a training institute’s front desk"
          sample="A made-up night at a made-up institute."
        />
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
