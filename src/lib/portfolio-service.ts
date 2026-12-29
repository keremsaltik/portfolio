import { supabase } from "./supabase";
import { DATA } from "@/data/portfolio-data";
import { Language, localizeDate, localizeText, pickText, translations } from "@/lib/i18n";

// Veri dilden bağımsız olarak bir kez çekilir; dil seçimi localizePortfolio içinde uygulanır.
export async function getPortfolioRows() {
  try {
    const [profile, projects, publications, skills, experience] = await Promise.all([
      supabase.from("profile").select("*").limit(1).maybeSingle(),
      supabase.from("projects").select("*").order("sort_order", { ascending: true }),
      supabase.from("publications").select("*").order("sort_order", { ascending: true }),
      supabase.from("skills").select("*").order("sort_order", { ascending: true }),
      supabase.from("experience").select("*").order("sort_order", { ascending: true }),
    ]);

    return {
      profile: profile.data,
      projects: projects.data || [],
      publications: publications.data || [],
      skills: skills.data || [],
      experience: experience.data || [],
    };
  } catch (error) {
    console.error("Veri Çekme Hatası:", error);
    return { profile: null, projects: [], publications: [], skills: [], experience: [] };
  }
}

export type PortfolioRows = Awaited<ReturnType<typeof getPortfolioRows>>;

export function localizePortfolio(rows: PortfolioRows, lang: Language) {
  const p = rows.profile;
  const status = translations[lang].hero.status;

  const profile = p
    ? {
        name: p.name,
        title: pickText(p.title_tr, p.title_en, lang),
        about: pickText(p.about_tr, p.about_en, lang),
        email: p.email,
        github: p.github_url,
        linkedin: p.linkedin_url,
        cv_url: lang === "tr" ? p.cv_url_tr || p.cv_url : p.cv_url_en || p.cv_url_tr || p.cv_url,
        isAvailable: p.is_available ?? true,
        statusText: (lang === "tr" ? p.status_tr : p.status_en) || status,
        metaTitle: localizeText(p.meta_title, lang) || `${p.name} | ${lang === "tr" ? DATA.title : DATA.titleEn}`,
      }
    : {
        name: DATA.name,
        title: lang === "tr" ? DATA.title : DATA.titleEn,
        about: lang === "tr" ? DATA.about : DATA.aboutEn,
        email: DATA.contact.email,
        github: DATA.contact.social.github.url,
        linkedin: DATA.contact.social.linkedin.url,
        cv_url: "#",
        isAvailable: true,
        statusText: status,
        metaTitle: `${DATA.name} | ${lang === "tr" ? DATA.title : DATA.titleEn}`,
      };

  const localizeTags = (tags: string[] | null) => (tags || []).map((tag) => localizeText(tag, lang));

  return {
    profile,
    projects: rows.projects.map((project) => ({
      id: project.id,
      title: project.title,
      subtitle: pickText(project.subtitle_tr, project.subtitle_en, lang),
      description: pickText(project.description_tr, project.description_en, lang),
      technologies: localizeTags(project.technologies),
      link: project.link,
      isLiveAppStore: project.is_live_app_store,
      imageUrl: project.image_url,
      architecture: pickText(project.architecture_tr, project.architecture_en, lang),
      security: pickText(project.security_tr, project.security_en, lang),
    })),
    publications: rows.publications.map((pub) => ({
      id: pub.id,
      title: pub.title,
      journal: pub.journal,
      year: localizeDate(pub.year, lang),
      type: pickText(pub.type_tr, pub.type_en, lang),
      description: pickText(pub.description_tr, pub.description_en, lang),
      link: pub.link,
    })),
    skills: rows.skills.map((skill) => ({
      id: skill.id,
      category: pickText(skill.category_tr, skill.category_en, lang),
      items: localizeTags(skill.items),
      icon: skill.icon || "code",
    })),
    experience: rows.experience.map((item) => ({
      id: item.id,
      title: item.title,
      subtitle: pickText(item.subtitle_tr, item.subtitle_en, lang),
      period: localizeDate(item.period, lang),
      description: pickText(item.description_tr, item.description_en, lang),
      technologies: localizeTags(item.technologies),
      type: item.type,
    })),
  };
}
