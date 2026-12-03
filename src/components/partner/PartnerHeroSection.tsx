"use client";

import type { Locale, PartnerAudience } from "@/content";
import { pagePath } from "@/content";
import { StrategyHeroSection } from "../strategy/StrategyHeroSection";

type Props = {
  eyebrow: string;
  title: string;
  body: string;
  locale: Locale;
  audiences: PartnerAudience[];
};

const AUDIENCE_IMAGES: Record<string, string> = {
  investors: "/partner/inversionistas_gold.webp",
  government: "/partner/gobierno_gold.webp",
  operators: "/partner/socios_gold.webp",
};

export function PartnerHeroSection({
  eyebrow,
  title,
  body,
  locale,
  audiences,
}: Props) {
  const backdropImages = audiences
    .map((audience) => {
      const src = AUDIENCE_IMAGES[audience.id];
      if (!src) return null;
      return {
        src,
        zoomOnHover: true,
        alt: audience.title,
        href: `${pagePath(locale, "partner")}#${audience.id}`,
      };
    })
    .filter((image): image is NonNullable<typeof image> => Boolean(image));

  return (
    <StrategyHeroSection
      locale={locale}
      backdropImages={backdropImages}
      showTitleOverlay
      showImageLabels={false}
      hideGear
      section={{
        eyebrow,
        title,
        titleAs: "h1",
        paragraphs: [body],
        variant: "navy",
      }}
    />
  );
}
