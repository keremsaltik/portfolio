import type { Project } from "@/lib/portfolio-service";
import type { ImageRatios } from "@/lib/ratio";
import { translations, type Language } from "@/lib/i18n";
import { COVER_PROJECT_COUNT } from "@/lib/site";
import { ProjectCard } from "./project-card";

const TONES = ["var(--card1)", "var(--card2)", "var(--card3)", "var(--card4)"];

interface Props {
  projects: Project[];
  ratios: ImageRatios;
  lang: Language;
}

export function Projects({ projects, ratios, lang }: Props) {
  const t = translations[lang].projects;
  const card = (project: Project, index: number, large: boolean) => (
    <ProjectCard key={project.id} project={project} ratios={ratios} tone={TONES[index % TONES.length]} large={large} t={t} />
  );
  const small = projects.slice(COVER_PROJECT_COUNT);

  if (projects.length === 0) return null;
  return (
    <section id="projeler" className="wrap-cards projects" aria-label={t.label}>
      {projects.slice(0, COVER_PROJECT_COUNT).map((project, i) => card(project, i, true))}
      {small.length > 0 && (
        <div className="small-cards">{small.map((project, i) => card(project, i + COVER_PROJECT_COUNT, false))}</div>
      )}
    </section>
  );
}
