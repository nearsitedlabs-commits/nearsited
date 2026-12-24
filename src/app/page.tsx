import type { Viewport } from "next";
import { TASKS } from "@/components/site/content";
import { JobPicker } from "@/components/site/JobPicker";
import { OldEnquiries } from "@/components/site/OldEnquiries";
import { Report } from "@/components/site/Report";
import { Built, Duties, Footer, Header, Intro, Questions, Start, Team } from "@/components/site/Sections";
import { SiteShell } from "@/components/site/SiteShell";
import { TwoWays } from "@/components/site/TwoWays";
import { Worth } from "@/components/site/Worth";
import hero from "@/components/site/old.module.css";

export const viewport: Viewport = { themeColor: "#dfe5fb" };

export default function Home() {
  return (
    <SiteShell>
      <main>
        <Header />
        <div className={hero.hero}>
          <Intro
            title={["Start with the students", "who already asked."]}
            text="Your institute has people who asked about a course and never joined. We ask them again, politely, and your counsellors call the ones who reply. Then the same system looks after every new enquiry."
          />
          <OldEnquiries />
        </div>
        <TwoWays />
        <JobPicker tasks={TASKS} title="One system, five jobs" note="Sample names, fees and dates. Yours would use your own." />
        <Report
          title="Every Monday, you know where everyone went."
          text="One page tells you who joined, who’s still deciding and who said no, with the reason. You can see what your enquiries are worth and what to change."
        />
        <Worth />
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
