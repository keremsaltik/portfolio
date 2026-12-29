import type { Project } from "@/lib/portfolio-service";
import { translations, type Language } from "@/lib/i18n";
import { ProjectCard } from "./project-card";

const LARGE_COUNT = 2;
const TONES = ["var(--card1)", "var(--card2)", "var(--card3)", "var(--card4)"];

export function Projects({ projects, lang }: { projects: Project[]; lang: Language }) {
  const t = translations[lang].projects;
  const card = (project: Project, index: number, large: boolean) => (
    <ProjectCard key={project.id} project={project} tone={TONES[index % TONES.length]} large={large} lang={lang} t={t} />
  );
  const small = projects.slice(LARGE_COUNT);

  if (projects.length === 0) return null;
  return (
    <section id="projeler" className="wrap-cards projects" aria-label={t.label}>
      {projects.slice(0, LARGE_COUNT).map((project, i) => card(project, i, true))}
      {small.length > 0 && (
        <div className="small-cards">{small.map((project, i) => card(project, i + LARGE_COUNT, false))}</div>
      )}
    </section>
  );
}
