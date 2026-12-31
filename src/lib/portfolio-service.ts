import { cache } from "react";
import { supabase } from "@/lib/supabase";
import { FALLBACK_ROWS } from "@/data/portfolio-data";
import { cvDownloadUrl } from "@/lib/cv";
import { Language, localizeDate, pickText, translations } from "@/lib/i18n";

type Text = string | null;

export interface ProfileRow {
  name: string;
  title_tr?: Text;
  title_en?: Text;
  about_tr?: Text;
  about_en?: Text;
  email: string;
  github_url?: Text;
  linkedin_url?: Text;
  cv_url?: Text;
  cv_url_tr?: Text;
  cv_url_en?: Text;
  is_available?: boolean | null;
  status_tr?: Text;
  status_en?: Text;
  meta_title?: Text;
  meta_description?: Text;
  keywords?: string[] | null;
}

export interface ProjectRow {
  id: string | number;
  title: string;
  subtitle_tr?: Text;
  subtitle_en?: Text;
  description_tr?: Text;
  description_en?: Text;
  architecture_tr?: Text;
  architecture_en?: Text;
  security_tr?: Text;
  security_en?: Text;
  technologies?: string[] | null;
  link?: Text;
  is_live_app_store?: boolean | null;
  image_url?: Text;
}

export interface ExperienceRow {
  id: string | number;
  title: string;
  type: string;
  subtitle_tr?: Text;
  subtitle_en?: Text;
  period?: Text;
  description_tr?: Text;
  description_en?: Text;
}

export interface PublicationRow {
  id: string | number;
  title: string;
  journal?: Text;
  year?: Text;
  description_tr?: Text;
  description_en?: Text;
  link?: Text;
}

export interface SkillRow {
  id: string | number;
  category_tr?: Text;
  category_en?: Text;
  items?: string[] | null;
}

export interface PortfolioRows {
  profile: ProfileRow;
  projects: ProjectRow[];
  publications: PublicationRow[];
  skills: SkillRow[];
  experience: ExperienceRow[];
}

const TIMEOUT_MS = 3000;

/**
 * Sunucuda her istekte panelden okunur, böylece değişiklikler hemen görünür.
 * cache() yalnızca aynı istek içindeki tekrarları (layout, sayfa, metadata) birleştirir.
 */
export const getPortfolioRows = cache(async (): Promise<PortfolioRows> => {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const list = (table: string) =>
    supabase.from(table).select("*").order("sort_order", { ascending: true }).abortSignal(signal).throwOnError();

  try {
    const [profile, projects, publications, skills, experience] = await Promise.all([
      supabase.from("profile").select("*").limit(1).abortSignal(signal).maybeSingle().throwOnError(),
      list("projects"),
      list("publications"),
      list("skills"),
      list("experience"),
    ]);
    if (!profile.data) throw new Error("Profil kaydı bulunamadı");

    return {
      profile: profile.data,
      projects: projects.data ?? [],
      publications: publications.data ?? [],
      skills: skills.data ?? [],
      experience: experience.data ?? [],
    };
  } catch (error) {
    console.error("Panel verisi okunamadı, yedek içerik gösteriliyor:", error);
    return FALLBACK_ROWS;
  }
});

/** "2025 (Volume 10)" -> "Cilt 10, 2025" */
function publicationDate(year: Text | undefined, lang: Language) {
  return localizeDate(year, lang).replace(/^(\d{4})\s*\((.+)\)$/, "$2, $1");
}

/** "Not Ortalaması: 3.26 / 4.00 ..." -> "ortalama 3.26" */
function gradeAverage(description: string, lang: Language) {
  const grade = description.match(/(\d[.,]\d{1,2})\s*\/\s*4/)?.[1];
  return grade ? `${translations[lang].gpa}\u00a0${grade}` : "";
}

const joinParts = (...parts: string[]) => parts.filter(Boolean).join(", ");

export function localizePortfolio(rows: PortfolioRows, lang: Language) {
  const p = rows.profile;
  const title = pickText(p.title_tr, p.title_en, lang);
  const timeline = (type: "work" | "education") =>
    rows.experience
      .filter((item) => (item.type === "education") === (type === "education"))
      .map((item) => {
        const role = pickText(item.subtitle_tr, item.subtitle_en, lang);
        const period = localizeDate(item.period, lang);
        const description = pickText(item.description_tr, item.description_en, lang);
        return {
          id: String(item.id),
          title: item.title,
          detail: joinParts(role, period, type === "education" ? gradeAverage(description, lang) : ""),
        };
      });

  return {
    profile: {
      name: p.name,
      title,
      about: pickText(p.about_tr, p.about_en, lang),
      email: p.email,
      github: p.github_url || null,
      linkedin: p.linkedin_url || null,
      resume: cvDownloadUrl(lang === "tr" ? p.cv_url_tr || p.cv_url : p.cv_url_en || p.cv_url_tr || p.cv_url, lang),
      isAvailable: p.is_available ?? true,
      metaTitle: p.meta_title || [p.name, title].filter(Boolean).join(" | "),
    },
    projects: rows.projects.map((project) => ({
      id: String(project.id),
      title: project.title,
      subtitle: pickText(project.subtitle_tr, project.subtitle_en, lang),
      description: pickText(project.description_tr, project.description_en, lang),
      architecture: pickText(project.architecture_tr, project.architecture_en, lang),
      security: pickText(project.security_tr, project.security_en, lang),
      technologies: (project.technologies ?? []).join(", "),
      link: project.link || null,
      isLiveAppStore: project.is_live_app_store ?? false,
      images: (project.image_url ?? "")
        .split(",")
        .map((url) => url.trim())
        .filter(Boolean),
    })),
    work: timeline("work"),
    education: timeline("education"),
    publications: rows.publications.map((pub) => ({
      id: String(pub.id),
      title: pub.title,
      source: joinParts(pub.journal ?? "", publicationDate(pub.year, lang)),
      abstract: pickText(pub.description_tr, pub.description_en, lang),
      link: pub.link || null,
    })),
    skills: rows.skills.map((skill) => ({
      id: String(skill.id),
      category: pickText(skill.category_tr, skill.category_en, lang),
      items: (skill.items ?? []).join(", "),
    })),
  };
}

export type Portfolio = ReturnType<typeof localizePortfolio>;
export type Project = Portfolio["projects"][number];
