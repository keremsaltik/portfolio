import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { tr: `${SITE_URL}/?lang=tr`, en: `${SITE_URL}/?lang=en`, "x-default": SITE_URL };

  return [
    { url: SITE_URL, priority: 1 },
    { url: languages.tr, priority: 0.8 },
    { url: languages.en, priority: 0.8 },
  ].map((page) => ({ ...page, lastModified: new Date(), changeFrequency: "weekly", alternates: { languages } }));
}
