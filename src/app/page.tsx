import type { Metadata } from "next";
import { getPortfolioRows, localizePortfolio } from "@/lib/portfolio-service";
import { getImageRatios } from "@/lib/image-ratio";
import { translations } from "@/lib/i18n";
import { LANG_PARAM, toLanguage } from "@/lib/language";
import { getRequestLanguage } from "@/lib/request-language";
import { SITE_URL } from "@/lib/site";
import { SiteHeader } from "@/components/home/site-header";
import { Hero } from "@/components/home/hero";
import { Projects } from "@/components/home/projects";
import { Background } from "@/components/home/background";
import { Publications } from "@/components/home/publications";
import { Skills } from "@/components/home/skills";
import { Contact } from "@/components/home/contact";
import "./home.css";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const lang = await getRequestLanguage();
  const rows = await getPortfolioRows();
  const { profile } = localizePortfolio(rows, lang);

  // /?lang=tr ve /?lang=en ayrı sayfalardır; "/" ziyaretçinin diline göre değişir
  const param = (await searchParams)[LANG_PARAM];
  const explicit = toLanguage(typeof param === "string" ? param : null);
  const url = explicit ? `${SITE_URL}/?${LANG_PARAM}=${explicit}` : SITE_URL;

  // Meta açıklama panelde tek dilli ve Türkçe; İngilizce sayfada tanıtım metni kullanılır
  const description = (lang === "tr" && rows.profile.meta_description) || profile.about;

  return {
    title: { absolute: profile.metaTitle },
    description,
    keywords: rows.profile.keywords ?? undefined,
    alternates: {
      canonical: url,
      languages: {
        tr: `${SITE_URL}/?${LANG_PARAM}=tr`,
        en: `${SITE_URL}/?${LANG_PARAM}=en`,
        "x-default": SITE_URL,
      },
    },
    openGraph: {
      type: "website",
      locale: lang === "tr" ? "tr_TR" : "en_US",
      alternateLocale: lang === "tr" ? "en_US" : "tr_TR",
      url,
      title: profile.metaTitle,
      description,
      siteName: `${profile.name} Portfolio`,
    },
    twitter: { card: "summary_large_image", title: profile.metaTitle, description },
  };
}

export default async function Home() {
  const lang = await getRequestLanguage();
  const { profile, projects, work, education, publications, skills } = localizePortfolio(
    await getPortfolioRows(),
    lang,
  );
  const ratios = await getImageRatios(projects.flatMap((project) => project.images));
  const t = translations[lang];

  return (
    <div className="site">
      <a className="skip" href="#icerik">
        {t.skip}
      </a>
      <SiteHeader lang={lang} isAvailable={profile.isAvailable} />
      <main id="icerik" tabIndex={-1}>
        <Hero profile={profile} t={t} />
        <Projects projects={projects} ratios={ratios} lang={lang} />
        <Background work={work} education={[...education, ...t.certificates.map((c) => ({ ...c, id: c.title }))]} t={t} />
        <Publications publications={publications} t={t.publications} />
        <Skills skills={skills} title={t.skills} />
      </main>
      <Contact profile={profile} t={t.contact} />
      {/* JavaScript kapalıysa kapalı duran ayrıntılar da okunabilsin */}
      <noscript>
        <style>{".site .panel{display:block!important}.site .toggle,.site .copy{display:none!important}"}</style>
      </noscript>
    </div>
  );
}
