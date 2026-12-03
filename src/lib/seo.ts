import type { Metadata } from "next";
import { pagePath, type Locale, type PageKey } from "@/content";

export const SITE_URL = "https://veniof.com";
export const SITE_NAME = "VIOF";
export const SITE_NAME_FULL =
  "VIOF | Venezuela Infrastructure Opportunity Fund";

export function pageAlternates(
  locale: Locale,
  key: PageKey,
): Metadata["alternates"] {
  const en = pagePath("en", key);
  const es = pagePath("es", key);
  return {
    canonical: `${SITE_URL}${pagePath(locale, key)}`,
    languages: {
      en: `${SITE_URL}${en}`,
      es: `${SITE_URL}${es}`,
      "x-default": `${SITE_URL}${en}`,
    },
  };
}

export function pageMetadata(
  locale: Locale,
  key: PageKey,
  title: string,
  description: string,
): Metadata {
  const url = `${SITE_URL}${pagePath(locale, key)}`;
  const ogLocale = locale === "es" ? "es_ES" : "en_US";
  const ogAlternate = locale === "es" ? "en_US" : "es_ES";

  return {
    title,
    description,
    alternates: pageAlternates(locale, key),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      locale: ogLocale,
      alternateLocale: [ogAlternate],
      images: [
        {
          url: "/share.png",
          width: 1200,
          height: 630,
          alt: SITE_NAME_FULL,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/share.png"],
    },
  };
}

export function organizationJsonLd(locale: Locale) {
  const description =
    locale === "es"
      ? "Fondo de inversión administrado desde EE. UU. que se asocia con operadores e instituciones venezolanas para rehabilitar activos industriales e infraestructura esenciales."
      : "A US-managed investment fund partnering with operators and Venezuelan institutions to rehabilitate essential industrial and infrastructure assets.";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        legalName: "Venezuela Infrastructure Opportunity Fund",
        url: SITE_URL,
        logo: `${SITE_URL}/favicon.svg`,
        description,
        areaServed: ["VE", "US", "GY"],
        knowsLanguage: ["en", "es"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME_FULL,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: ["en", "es"],
      },
    ],
  };
}
