import type { MetadataRoute } from "next";
import { locales, pagePath, type PageKey } from "@/content";

const SITE = "https://veniof.com";

const PAGES: { key: PageKey; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] =
  [
    { key: "home", changeFrequency: "weekly", priority: 1 },
    { key: "strategy", changeFrequency: "monthly", priority: 0.9 },
    { key: "projects", changeFrequency: "monthly", priority: 0.9 },
    { key: "team", changeFrequency: "monthly", priority: 0.8 },
    { key: "partner", changeFrequency: "monthly", priority: 0.9 },
    { key: "contact", changeFrequency: "monthly", priority: 0.7 },
    { key: "privacy", changeFrequency: "yearly", priority: 0.3 },
  ];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return PAGES.flatMap(({ key, changeFrequency, priority }) =>
    locales.map((locale) => {
      const path = pagePath(locale, key);
      return {
        url: `${SITE}${path}`,
        lastModified,
        changeFrequency,
        priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map((lang) => [lang, `${SITE}${pagePath(lang, key)}`]),
          ),
        },
      };
    }),
  );
}
