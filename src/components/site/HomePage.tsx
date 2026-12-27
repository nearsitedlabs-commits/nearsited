import { FrontDesk } from "./FrontDesk";
import { JobPicker } from "./JobPicker";
import { Parts } from "./Parts";
import { contentFor, type Region } from "./region";
import { Report } from "./Report";
import { Duties, Footer, Header, Intro, Questions, Start } from "./Sections";
import { SiteShell } from "./SiteShell";
import { TwoWays } from "./TwoWays";
import { Worth } from "./Worth";
import hero from "./desk.module.css";

/** The home page. / is for the UAE, /uk for the UK. Only words, money and the contact button differ. */
export function HomePage({ region }: { region: Region }) {
  const c = contentFor(region);
  const who = region === "uk" ? "training centres in the UK" : "training institutes in Dubai";
  return (
    <SiteShell>
      <main>
        <Header region={region} />
        <div className={hero.hero}>
          <Intro
            region={region}
            title={["You teach.", "We run the admin."]}
            text={`One system for ${who}. It answers enquiries, follows up, enrols students, chases fees, runs class reminders and tells you how the week went. Take all of it, or only the parts you need.`}
          />
          <FrontDesk messages={c.DESK} />
        </div>
        <TwoWays days={c.TWO_WAYS} />
        <JobPicker tasks={c.TASKS} title="What it takes off your team" note="Sample names, fees and dates. Yours would use your own." />
        <Report
          report={c.REPORT}
          title="Every Monday, one page tells you how the week went."
          text="Who asked, who joined, who owes money and who missed a class. You can see what’s working without asking three people."
        />
        <Worth region={region} />
        <Duties region={region} />
        <Parts region={region} title="Take all of it, or only the parts you need." intro={`Hi, I saw nearsited.io. We run a training ${region === "uk" ? "centre in the UK" : "institute"}.`} />
        <Start region={region} />
        <Questions region={region} />
      </main>
      <Footer region={region} />
    </SiteShell>
  );
}
