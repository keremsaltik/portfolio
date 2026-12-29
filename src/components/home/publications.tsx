"use client";

import { useId, useState } from "react";
import type { Portfolio } from "@/lib/portfolio-service";
import type { Translations } from "@/lib/i18n";

type Texts = Translations["publications"];
type Publication = Portfolio["publications"][number];

export function Publications({ publications, t }: { publications: Publication[]; t: Texts }) {
  if (publications.length === 0) return null;
  return (
    <section id="yayinlar" className="wrap publications">
      <h2 className="section-title">{t.title}</h2>
      <div className="publication-grid">
        {publications.map((publication) => (
          <PublicationCard key={publication.id} publication={publication} t={t} />
        ))}
      </div>
    </section>
  );
}

function PublicationCard({ publication, t }: { publication: Publication; t: Texts }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <article className="publication reveal">
      <h3 lang="en">{publication.title}</h3>
      <p>{publication.source}</p>
      <div>
        <div className="actions">
          {publication.abstract && (
            <button type="button" className="btn btn-plain btn-small toggle" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
              {open ? t.hideAbstract : t.showAbstract}
            </button>
          )}
          {publication.link && (
            <a className="btn btn-plain btn-small" href={publication.link}>
              {t.readPaper}
            </a>
          )}
        </div>
        {publication.abstract && (
          <p id={panelId} className="panel abstract" data-open={open || undefined}>
            {publication.abstract}
          </p>
        )}
      </div>
    </article>
  );
}
