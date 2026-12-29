import type { Translations } from "@/lib/i18n";

type Entry = { id: string; title: string; detail: string };

export function Background({ work, education, t }: { work: Entry[]; education: Entry[]; t: Translations }) {
  const columns = [
    { title: t.experience, entries: work },
    { title: t.education, entries: education },
  ].filter((column) => column.entries.length > 0);

  return (
    <section id="deneyim" className="wrap columns">
      {columns.map((column) => (
        <div key={column.title} className="reveal">
          <h2 className="section-title">{column.title}</h2>
          {column.entries.map((entry) => (
            <div key={entry.id} className="entry">
              <h3>{entry.title}</h3>
              <p>{entry.detail}</p>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
