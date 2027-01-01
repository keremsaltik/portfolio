"use client";

import { useId, useState } from "react";
import type { Project } from "@/lib/portfolio-service";
import type { ImageRatios } from "@/lib/ratio";
import type { Translations } from "@/lib/i18n";
import { getJoinedShots } from "@/data/joined-shots";
import { CardImage } from "./card-image";
import { Gallery } from "./gallery";

interface Props {
  project: Project;
  ratios: ImageRatios;
  tone: string;
  large: boolean;
  t: Translations["projects"];
}

/** Link yoksa ya da geçersizse null döner ve düğme çıkmaz */
function linkLabel(link: string | null, t: Translations["projects"]) {
  if (!link || !URL.canParse(link)) return null;
  const host = new URL(link).hostname.replace(/^www\./, "");
  if (host === "apps.apple.com") return "App Store";
  if (host === "github.com") return "GitHub";
  return t.visitSite;
}

/** "Docura - Smart Archive": ad büyük, alt ad altında küçük. Tire yalnızca ekran okuyucu ve kopyalama için durur. */
function CardTitle({ title }: { title: string }) {
  const [, name, separator, subname] = title.match(/^(.*?\S)(\s+[-–—]\s+)(\S.*)$/) ?? [];
  if (!name) return <h2>{title}</h2>;
  return (
    <h2>
      {name}
      <span className="sr-only">{separator}</span>
      <span className="card-subname">{subname}</span>
    </h2>
  );
}

export function ProjectCard({ project, ratios, tone, large, t }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const cover = large ? project.images[0] : undefined;

  // Alt başlık da "App Store'da yayında" diyorsa bir kez yazılır
  const badge = project.isLiveAppStore ? t.liveOnAppStore : "";
  const subtitle = badge && /app store/i.test(project.subtitle) ? "" : project.subtitle;

  const details = [
    { title: t.architecture, text: project.architecture },
    { title: t.security, text: project.security },
    { title: t.technologies, text: large ? project.technologies : "" },
  ].filter((item) => item.text);
  const hasDetails = details.length > 0 || project.images.length > 0;
  const label = linkLabel(project.link, t);

  return (
    <article className={`card reveal ${large ? "card-large" : "card-small"}${cover ? " has-image" : ""}`} style={{ background: tone }}>
      <div className="card-top">
        <div className="card-text">
          {badge && <p className="card-badge">{badge}</p>}
          <CardTitle title={project.title} />
          {subtitle && <p className="card-line">{subtitle}</p>}
          {project.description && <p className="card-about">{project.description}</p>}
          {!large && project.technologies && <p className="card-tech">{project.technologies}</p>}
          {(hasDetails || label) && (
            <div className="actions">
              {hasDetails && (
                <button type="button" className="btn btn-main toggle" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
                  {open ? t.hideDetails : t.showDetails}
                </button>
              )}
              {project.link && label && (
                <a className="btn btn-plain" href={project.link}>
                  {label}
                </a>
              )}
            </div>
          )}
        </div>
        {cover && <CardImage src={cover} ratio={ratios[cover]} />}
      </div>

      {hasDetails && (
        <div id={panelId} className="panel card-panel" data-open={open || undefined}>
          {/* Görseller ancak ayrıntılar açılınca yüklenir */}
          {open && project.images.length > 0 && (
            <Gallery images={project.images} title={project.title} ratios={ratios} joined={getJoinedShots(project.title)} t={t} />
          )}
          {details.length > 0 && (
            <div className="facts">
              {details.map((item) => (
                <div key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
