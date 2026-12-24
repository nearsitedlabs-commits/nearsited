import Link from "next/link";
import { BUILT, CLINICS, CONTACT, DUTIES, INSTITUTES, QUESTIONS, STEPS, TEAM, WHATSAPP_URL } from "./content";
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

function WhatsAppLink({ children }: { children: React.ReactNode }) {
  return <a className={s.button} href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function Header() {
  return (
    <header className={s.header}>
      <Link href="/" className={s.brand}><Mark />NearSited Labs</Link>
      <nav aria-label="Main">
        <a href="#jobs">What we automate</a>
        <Link href={`/${CLINICS.slug}`}>{CLINICS.name}</Link>
        <Link href={`/${INSTITUTES.slug}`}>{INSTITUTES.name}</Link>
        <a href="#start">How we start</a>
        <a className={s.navButton} href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
      </nav>
    </header>
  );
}

export function Intro({ title, text }: { title: string[]; text: string }) {
  return (
    <div className={s.intro}>
      <h1>{title.map((line) => <span key={line}>{line} </span>)}</h1>
      <div>
        <p>{text}</p>
        <WhatsAppLink>Message us on WhatsApp</WhatsAppLink>
      </div>
    </div>
  );
}

export function Doors() {
  return (
    <section className={s.doors} aria-labelledby="doors-title">
      <h2 id="doors-title">See it in your business</h2>
      <div className={s.doorRow}>
        {[CLINICS, INSTITUTES].map((n) => (
          <Link key={n.slug} href={`/${n.slug}`} className={s.door}>
            <span className={s.doorSheet}><b>{n.name}</b><span>{n.door}</span><u>See a night at the desk</u></span>
          </Link>
        ))}
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={s.door}>
          <span className={s.doorSheet}><b>Something else</b><span>Tell us the job that eats your week. We’ll say whether it can be automated.</span><u>Tell us on WhatsApp</u></span>
        </a>
      </div>
    </section>
  );
}

export function Team() {
  return (
    <section className={s.built} aria-labelledby="team-title">
      <h2 id="team-title">Who you’ll hear from</h2>
      <div>
        {TEAM.map((t) => (
          <div key={t.name}>
            <h3>{t.name}, {t.role}</h3>
            <p>{t.text}</p>
            {t.note && <p className={s.memberNote}>{t.note}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Built() {
  return (
    <section className={s.built} aria-labelledby="built-title">
      <h2 id="built-title">Already built</h2>
      <div>
        {BUILT.map((b) => <div key={b.name}><h3>{b.name}</h3><p>{b.text}</p></div>)}
        <p className={s.note}>These are our own products, not client work.</p>
      </div>
    </section>
  );
}

export function Duties() {
  return (
    <section className={s.duties} aria-labelledby="duties-title">
      <h2 id="duties-title">Who does what</h2>
      <table>
        <thead><tr><th scope="col">When</th><th scope="col">The system</th><th scope="col">Your team</th></tr></thead>
        <tbody>
          {DUTIES.map((d) => (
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

export function Start() {
  return (
    <section className={s.start} id="start" aria-labelledby="start-title">
      <div className={s.startInner}>
        <div>
          <h2 id="start-title">How we start</h2>
          <ol className={s.steps}>
            {STEPS.map((step) => (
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

export function Questions() {
  return (
    <section className={s.questions} id="questions" aria-labelledby="questions-title">
      <h2 id="questions-title">Fair questions</h2>
      <div>
        {QUESTIONS.map(({ q, a }) => (
          <details key={q} name="questions"><summary>{q}</summary><p>{a}</p></details>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className={s.footer}>
      <p className={s.footerLine}><DubaiTime /> <span>You can still message us.</span></p>
      <WhatsAppLink>Message us on WhatsApp</WhatsAppLink>
      <div className={s.footerEnd}>
        <p>NearSited Labs, Dubai. Automation for small businesses.</p>
        <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></p>
      </div>
    </footer>
  );
}
