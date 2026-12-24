import type { Niche } from "./content";
import { JobPicker } from "./JobPicker";
import { NightDesk } from "./NightDesk";
import { Duties, Footer, Header, Intro, Questions, Start, Team } from "./Sections";
import { SiteShell } from "./SiteShell";

/** One business type: its own night, its own jobs, the same offer. */
export function NichePage({ niche }: { niche: Niche }) {
  return (
    <SiteShell>
      <main>
        <NightDesk messages={niche.messages} label={niche.deskLabel} sample={niche.sample}>
          <Header />
          <Intro title={niche.title} text={niche.intro} />
        </NightDesk>
        <JobPicker tasks={niche.tasks} title="Which job eats the most time?" note="Sample names, prices and dates. Yours would use your own." />
        <Duties />
        <Team />
        <Start />
        <Questions />
      </main>
      <Footer />
    </SiteShell>
  );
}
