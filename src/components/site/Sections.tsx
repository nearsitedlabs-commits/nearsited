import Link from "next/link";
import { CONTACT, whatsappUrl } from "./content";
import { contentFor, HOME, type Region } from "./region";
import { DubaiTime } from "./DubaiTime";
import s from "./site.module.css";

export function Mark() {
  return (
    <svg viewBox="0 0 34 30" className={s.mark} aria-hidden="true">
      <rect x="11" y="9" width="21" height="19" fill="#FFB0C8" stroke="currentColor" strokeWidth="2" />
      <rect x="6.5" y="5" width="21" height="19" fill="#FFE05C" stroke="currentColor" strokeWidth="2" />
      <rect x="2" y="1" width="21" height="19" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <path d="M6.5 7.5h12M6.5 12.5h7" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

const emailUrl = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Help with our admin")}`;
/** WhatsApp first in the UAE, email first in the UK. The other one is always next to it. */
function ContactLinks({ region }: { region: Region }) {
  const whatsapp = (className: string) => <a key="w" className={className} href={whatsappUrl(region)} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>;
  const email = (className: string) => <a key="e" className={className} href={emailUrl}>Email us</a>;
  return <div className={s.contact}>{region === "uk" ? [email(s.button), whatsapp(s.second)] : [whatsapp(s.button), email(s.second)]}</div>;
}

export function Header({ region }: { region: Region }) {
  return (
    <header className={s.header}>
      <Link href={HOME[region]} className={s.brand}><Mark />NearSited Labs</Link>
      <nav aria-label="Main">
        <a href="#jobs">What it does</a>
        <a href="#parts">Pick your parts</a>
        <a href="#start">How we start</a>
        <a href="#questions">Questions</a>
        {region === "uk"
          ? <a className={s.navButton} href={emailUrl}>Email us</a>
          : <a className={s.navButton} href={whatsappUrl(region)} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>}
      </nav>
    </header>
  );
}

export function Intro({ title, text, region }: { title: string[]; text: string; region: Region }) {
  return (
    <div className={s.intro}>
      <h1>{title.map((line) => <span key={line}>{line} </span>)}</h1>
      <div>
        <p>{text}</p>
        <ContactLinks region={region} />
      </div>
    </div>
  );
}

export function Duties({ region }: { region: Region }) {
  return (
    <section className={s.duties} aria-labelledby="duties-title">
      <h2 id="duties-title">Who does what</h2>
      <table>
        <thead><tr><th scope="col">When</th><th scope="col">The system</th><th scope="col">Your team</th></tr></thead>
        <tbody>
          {contentFor(region).DUTIES.map((d) => (
            <tr key={d.moment}>
              <th scope="row">{d.moment}</th>
              <td data-label="The system">{d.system}</td>
              <td data-label="Your team">{d.team}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function Start({ region }: { region: Region }) {
  return (
    <section className={s.start} id="start" aria-labelledby="start-title">
      <div className={s.startInner}>
        <div>
          <h2 id="start-title">How we start</h2>
          <ol className={s.steps}>
            {contentFor(region).STEPS.map((step) => (
              <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
            ))}
          </ol>
        </div>
        <div className={s.receipt}>
          <div className={s.stub}><h3>Half to start</h3><p>You get a fixed price before you decide.</p></div>
          <div className={s.stub}><h3>Half when it’s live</h3><p>You pay the rest once it’s doing the job.</p></div>
          <div className={s.stub}>
            <h3>Setup fee back if it isn’t working</h3>
            <p>We agree in writing what “working” means. If it isn’t doing that after the first month, we refund the setup fee.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Questions({ region }: { region: Region }) {
  return (
    <section className={s.questions} id="questions" aria-labelledby="questions-title">
      <h2 id="questions-title">Fair questions</h2>
      <div>
        {contentFor(region).QUESTIONS.map(({ q, a }) => (
          <details key={q} name="questions"><summary>{q}</summary><p>{a}</p></details>
        ))}
      </div>
    </section>
  );
}

export function Footer({ region }: { region: Region }) {
  return (
    <footer className={s.footer}>
      <p className={s.footerLine}><DubaiTime /> <span>You can still message us.</span></p>
      <ContactLinks region={region} />
      <div className={s.footerEnd}>
        <p>NearSited Labs, Dubai. Automation for training {region === "uk" ? "centres" : "institutes"}.</p>
        <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>{region === "uk" ? <Link href="/?site=uae" prefetch={false}>UAE site</Link> : <Link href="/uk">UK site</Link>}</p>
      </div>
    </footer>
  );
}
