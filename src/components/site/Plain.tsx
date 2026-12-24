import Link from "next/link";
import { CONTACT } from "./content";
import { Mark } from "./Sections";
import { SiteShell } from "./SiteShell";
import shared from "./site.module.css";
import s from "./plain.module.css";

/** Privacy, terms and "page not found". Words only, in the same look as the rest of the site. */
export function Plain({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <SiteShell>
      <main className={s.main}>
        <header className={shared.header}><Link href="/" className={shared.brand}><Mark />NearSited Labs</Link></header>
        <article className={s.text}>
          <h1>{title}</h1>
          {updated && <p className={s.updated}>Last changed on {updated}</p>}
          {children}
        </article>
      </main>
      <footer className={s.end}>
        <p><Link href="/">Home</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
      </footer>
    </SiteShell>
  );
}
