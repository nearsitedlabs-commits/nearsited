import { REPORT } from "./content";
import s from "./report.module.css";

type Group = { key: string; count: number; label: string; text: string };
type PageProps = { heading: string; total: number; totalLabel: string; groups: readonly Group[]; notes: { title: string; lines: string[] }[]; sample: string };

/** The owner's Monday page. One square is one person. */
export function ReportPage({ heading, total, totalLabel, groups, notes, sample }: PageProps) {
  const squares = groups.flatMap((g) => Array.from({ length: g.count }, () => g.key));
  return (
    <article className={s.page}>
      <h3>{heading}</h3>
      <p className={s.total}><b>{total}</b> {totalLabel}</p>
      <div className={s.squares} aria-hidden="true">{squares.map((key, i) => <i key={i} data-key={key} />)}</div>
      <dl className={s.groups}>
        {groups.map((g) => (
          <div key={g.label}>
            <dt><i data-key={g.key} aria-hidden="true" /><b>{g.count}</b> {g.label}</dt>
            <dd>{g.text}</dd>
          </div>
        ))}
      </dl>
      <div className={s.notes}>
        {notes.map((n) => <p key={n.title}><b>{n.title}</b>{n.lines.map((l) => <span key={l}>{l}</span>)}</p>)}
      </div>
      <p className={s.sample}>{sample}</p>
    </article>
  );
}

export function Report({ title, text }: { title: string; text: string }) {
  return (
    <section className={s.section} id="report" aria-labelledby="report-title">
      <div>
        <h2 id="report-title">{title}</h2>
        <p className={s.lead}>{text}</p>
      </div>
      <ReportPage
        heading="Last week"
        total={REPORT.asked}
        totalLabel="people asked or came back"
        groups={REPORT.groups}
        notes={[{ title: "Call today", lines: [REPORT.call] }, { title: "Worth knowing", lines: [REPORT.idea] }]}
        sample="Made-up numbers. Yours would come from your own enquiries."
      />
    </section>
  );
}
