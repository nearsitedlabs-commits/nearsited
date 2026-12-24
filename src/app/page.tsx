import type { Viewport } from "next";
import { TASKS } from "@/components/site/content";
import { FrontDesk } from "@/components/site/FrontDesk";
import { JobPicker } from "@/components/site/JobPicker";
import { Parts } from "@/components/site/Parts";
import { Report } from "@/components/site/Report";
import { Built, Duties, Footer, Header, Intro, Questions, Start, Team } from "@/components/site/Sections";
import { SiteShell } from "@/components/site/SiteShell";
import { TwoWays } from "@/components/site/TwoWays";
import { Worth } from "@/components/site/Worth";
import hero from "@/components/site/desk.module.css";

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export default function Home() {
  return (
    <SiteShell>
      <main>
        <Header />
        <div className={hero.hero}>
          <Intro
            title={["You teach.", "We run the admin."]}
            text="One system for training institutes in Dubai. It answers enquiries, follows up, enrols students, chases fees, runs class reminders and tells you how the week went. Take all of it, or only the parts you need."
          />
          <FrontDesk />
        </div>
        <TwoWays />
        <JobPicker tasks={TASKS} title="What it takes off your team" note="Sample names, fees and dates. Yours would use your own." />
        <Report
          title="Every Monday, one page tells you how the week went."
          text="Who asked, who joined, who owes money and who missed a class. You can see what’s working without asking three people."
        />
        <Worth />
        <Duties />
        <Team />
        <Built />
        <Parts title="Take all of it, or only the parts you need." intro="Hi, I saw nearsited.io. We run a training institute." />
        <Start />
        <Questions />
      </main>
      <Footer />
    </SiteShell>
  );
}
