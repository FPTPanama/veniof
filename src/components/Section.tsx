import { ArrowRight, CirclePlus } from "lucide-react";
import type { Section as SectionData } from "@/content/types";
import { type Locale } from "@/content";
import { BridgeGraphic } from "./BridgeGraphic";
import { HeroGirlBackdrop } from "./home/HeroGirlBackdrop";
import { HeroMobileVisual } from "./home/HeroMobileVisual";
import { HeroTextIntro } from "./home/HeroTextIntro";
import { VenezuelaMapOutline } from "./home/VenezuelaMapOutline";
import {
  NumberedFeatureCards,
  SectionActions,
  SectionEyebrow,
  SectionShell,
  sectionColors,
  titleSizeClass,
} from "./section-ui";

type Props = {
  section: SectionData;
  locale: Locale;
  showBridge?: boolean;
  /** Extra classes for SectionShell (layout only). */
  shellClassName?: string;
  contentClassName?: string;
  /** Same entrance as the home hero (title + body). */
  animateIntro?: boolean;
  /** Decorative asset pinned to the bottom of a hero (e.g. map outline). */
  heroBottomSrc?: string;
};

function titleWithBreaks(title: string) {
  return title.split("\n").map((line, index, lines) => (
    <span key={`${line}-${index}`}>
      {line}
      {index < lines.length - 1 ? <br /> : null}
    </span>
  ));
}

export function Section({
  section,
  locale,
  showBridge = false,
  shellClassName = "",
  contentClassName = "",
  animateIntro = false,
  heroBottomSrc,
}: Props) {
  const variant = section.variant ?? "light";
  const colors = sectionColors(variant);

  const TitleTag = section.titleAs === "h1" ? "h1" : "h2";
  const titleSize = titleSizeClass(section.titleAs ?? "h2");
  const isHero = section.titleAs === "h1";
  const heroCtaIcons = isHero
    ? {
        ctaStartIcon: (
          <CirclePlus aria-hidden className="h-4 w-4 shrink-0" />
        ),
        ctaEndIcon: <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />,
        linkVariant: "navy" as const,
        linkEndIcon: <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />,
        className:
          "mt-10 w-full flex-col items-stretch sm:w-auto sm:flex-row sm:items-center",
        ctaClassName: "w-full sm:w-auto",
        linkClassName: "w-full sm:w-auto",
      }
    : {};

  const paragraphs = section.paragraphs ?? [];
  const cards = section.cards ?? [];

  const isSplitPanels =
    cards.length === 2 && cards.every((card) => (card.bullets?.length ?? 0) > 0);

  const isNumberedFeatures =
    cards.length === 4 &&
    cards.every((card) => Boolean(card.body) && !card.bullets?.length);

  const useTextSplit =
    !isNumberedFeatures &&
    section.titleAs !== "h1" &&
    Boolean(section.title) &&
    paragraphs.length > 0;

  const splitAt = paragraphs.length >= 3 ? 2 : paragraphs.length;
  const sideParagraphs = useTextSplit ? paragraphs.slice(0, splitAt) : [];
  const fullParagraphs = useTextSplit
    ? paragraphs.slice(splitAt)
    : isNumberedFeatures
      ? []
      : paragraphs;

  const eyebrow = section.eyebrow ? (
    <SectionEyebrow colorClass={colors.eyebrow}>
      {section.eyebrow}
    </SectionEyebrow>
  ) : null;

  const heroImage = isHero ? section.image : undefined;

  return (
    <SectionShell
      variant={variant}
      className={shellClassName}
      contentClassName={contentClassName}
      backdrop={
        heroImage || heroBottomSrc ? (
          <>
            {heroImage ? (
              <HeroGirlBackdrop
                src={heroImage}
                alt=""
                imageClassName="origin-bottom-right object-contain object-bottom-right scale-[1.12]"
              />
            ) : null}
            {heroBottomSrc ? (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex w-full justify-center max-md:bottom-auto max-md:top-[40%] max-md:z-[1] max-md:-translate-y-1/2">
                <VenezuelaMapOutline
                  play="enter"
                  src={heroBottomSrc}
                  className="aspect-[997/305] w-[78%] max-w-[960px] max-md:w-[92%] max-md:opacity-90"
                />
              </div>
            ) : null}
          </>
        ) : undefined
      }
    >
      {isNumberedFeatures ? (
        <div>
          {eyebrow}
          <NumberedFeatureCards
            cards={cards}
            titleClassName={colors.itemTitle}
            bodyClassName={colors.itemBody}
            heading={
              <>
                {section.title ? (
                  <TitleTag
                    className={`w-full text-balance font-serif font-normal md:max-w-[36rem] ${titleSize} max-md:text-[32px] max-md:leading-[1.12] ${colors.title}`}
                  >
                    {titleWithBreaks(section.title)}
                  </TitleTag>
                ) : null}
                {paragraphs.length ? (
                  <div className="mt-7 max-w-[40rem] space-y-5">
                    {paragraphs.map((p) => (
                      <p
                        key={p.slice(0, 40)}
                        className={`text-pretty font-serif text-[18px] leading-[1.6] md:text-[19px] ${colors.body}`}
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                ) : null}
                <SectionActions
                  locale={locale}
                  isDark={colors.isDark}
                  ctas={section.ctas}
                  links={section.links}
                  {...heroCtaIcons}
                />
              </>
            }
          />
        </div>
      ) : (
        <>
          {heroImage ? (
            <HeroMobileVisual showGear={false} src={heroImage} alt="" />
          ) : null}

          <div
            className={
              heroImage
                ? "relative z-20 shrink-0 max-md:mt-3 sm:contents"
                : undefined
            }
          >
            {eyebrow}

            {useTextSplit ? (
              <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12 md:gap-8">
                <TitleTag
                  className={`text-balance font-serif font-normal ${titleSize} ${colors.title} md:col-span-5`}
                >
                  {section.title ? titleWithBreaks(section.title) : null}
                </TitleTag>
                <div className="space-y-5 md:col-span-7">
                  {sideParagraphs.map((p) => (
                    <p
                      key={p.slice(0, 40)}
                      className={`text-pretty font-serif text-[18px] leading-[1.6] md:text-[19px] ${colors.body}`}
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              (() => {
                const titleEl = section.title ? (
                  <TitleTag
                    data-hero-intro={animateIntro ? true : undefined}
                    className={`${
                      isHero
                        ? "w-full max-w-none sm:max-w-[50vw]"
                        : "max-w-[1020px]"
                    } text-balance font-serif font-normal ${titleSize} ${colors.title}${
                      animateIntro
                        ? " opacity-0 will-change-transform"
                        : ""
                    }`}
                  >
                    {titleWithBreaks(section.title)}
                  </TitleTag>
                ) : null;

                const subtitleEl = section.subtitle ? (
                  <p
                    data-hero-intro={animateIntro ? true : undefined}
                    className={`mt-4 max-w-[720px] text-balance font-serif text-[22px] leading-[1.35] sm:text-[26px] md:text-[28px] ${colors.title}${
                      animateIntro
                        ? " opacity-0 will-change-transform"
                        : ""
                    }`}
                  >
                    {section.subtitle}
                  </p>
                ) : null;

                const paragraphsEl = fullParagraphs.length ? (
                  <div
                    data-hero-intro={animateIntro ? true : undefined}
                    className={`space-y-5 ${
                      useTextSplit ? "mt-8 max-w-none" : "mt-7 max-w-[720px]"
                    }${animateIntro ? " opacity-0 will-change-transform" : ""}`}
                  >
                    {fullParagraphs.map((p) => (
                      <p
                        key={p.slice(0, 40)}
                        className={`text-pretty font-serif text-[18px] leading-[1.6] md:text-[19px] ${colors.body}`}
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                ) : null;

                const block = (
                  <>
                    {titleEl}
                    {subtitleEl}
                    {paragraphsEl}
                  </>
                );

                return animateIntro ? (
                  <HeroTextIntro>{block}</HeroTextIntro>
                ) : (
                  block
                );
              })()
            )}

            <SectionActions
              locale={locale}
              isDark={colors.isDark}
              ctas={section.ctas}
              links={section.links}
              {...heroCtaIcons}
            />
          </div>
        </>
      )}

      {showBridge ? <BridgeGraphic locale={locale} /> : null}

      {cards.length && !isNumberedFeatures ? (
        isSplitPanels ? (
          <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
            {cards.map((card) => (
              <article
                key={card.title}
                className="border-t border-line pt-8 text-ink"
              >
                <h3 className="font-serif text-[24px] text-ink md:text-[28px]">
                  {card.title}
                </h3>
                {card.bullets?.length ? (
                  <ul className="mt-6 space-y-3.5 text-slate">
                    {card.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex gap-3 text-[15px] leading-[1.55]"
                      >
                        <span
                          className="mt-[0.55em] h-px w-3 shrink-0 bg-navy"
                          aria-hidden
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <div
            className={`${
              section.title || section.eyebrow || paragraphs.length
                ? "mt-14"
                : ""
            } grid gap-6 ${
              cards.length >= 4
                ? "md:grid-cols-2 xl:grid-cols-4"
                : cards.length === 3
                  ? "md:grid-cols-3"
                  : "md:grid-cols-2"
            }`}
          >
            {cards.map((card) => (
              <article
                key={card.title}
                className="bg-transparent"
              >
                <h3 className={`font-serif text-[20px] ${colors.cardTitle}`}>
                  {card.title}
                </h3>
                {card.body ? (
                  <p
                    className={`mt-3 text-[15.5px] leading-[1.6] ${colors.cardBody}`}
                  >
                    {card.body}
                  </p>
                ) : null}
                {card.bullets?.length ? (
                  <ul className={`mt-4 space-y-2.5 ${colors.cardBody}`}>
                    {card.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex gap-3 text-[15px] leading-[1.5]"
                      >
                        <span className="mt-[0.65em] h-px w-3 shrink-0 bg-navy" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
        )
      ) : null}
    </SectionShell>
  );
}
