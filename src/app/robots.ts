import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin"], // Yönetim panelini arama motorlarına kapatıyoruz (Güvenlik)
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}