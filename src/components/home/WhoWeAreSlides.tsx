"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { ContentCard } from "@/content/types";

type Props = {
  cards: ContentCard[];
  /** Optional shared background override for every slide. */
  backgroundSrc?: string;
  /** `ink` = no photo backgrounds, ink type + lines (strategy). Default keeps home navy. */
  tone?: "navy" | "ink";
};

function withEmphasis(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (!part.startsWith("**")) return part;
    return <strong key={index}>{part.slice(2, -2)}</strong>;
  });
}

const DEFAULT_BACKGROUND = "/shared/mineral.webp";

/**
 * Pinned capability slides: scrub through cards with snap (rubber-band settle).
 */
export function WhoWeAreSlides({
  cards,
  backgroundSrc,
  tone = "navy",
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const isInk = tone === "ink";

  useEffect(() => {
    const root = rootRef.current;
    const panel = panelRef.current;
    const lines = linesRef.current;
    const progressFill = progressFillRef.current;
    if (!root || !panel || !lines || !progressFill || cards.length < 2) return;

    const mediaSlides = Array.from(
      panel.querySelectorAll<HTMLElement>("[data-capability-media]"),
    );
    const copySlides = Array.from(
      panel.querySelectorAll<HTMLElement>("[data-capability-copy]"),
    );
    const hasMedia = mediaSlides.length >= 2;
    if (copySlides.length < 2) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      showOnlyFirst(
        hasMedia ? [...mediaSlides, ...copySlides] : copySlides,
        hasMedia ? mediaSlides.length : 0,
      );
      progressFill.style.transform = "scaleX(1)";
      return;
    }

    let alive = true;
    let ctx: { revert: () => void } | undefined;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (!alive) return;

      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const firstLayer = hasMedia
          ? [mediaSlides[0], copySlides[0]]
          : [copySlides[0]];
        const restLayers = hasMedia
          ? [...mediaSlides.slice(1), ...copySlides.slice(1)]
          : copySlides.slice(1);

        gsap.set(firstLayer, {
          xPercent: 0,
          autoAlpha: 1,
        });
        gsap.set(restLayers, {
          xPercent: 100,
          autoAlpha: 1,
        });
        gsap.set(progressFill, { scaleX: 0, transformOrigin: "left center" });

        const scrollLength = () =>
          Math.round(window.innerHeight * (cards.length - 0.15));

        const stConfig = {
          trigger: panel,
          start: "center center",
          end: () => `+=${scrollLength()}`,
          scrub: 0.9,
        } as const;

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            ...stConfig,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: (value) => {
                const steps = cards.length - 1;
                return Math.round(value * steps) / steps;
              },
              duration: { min: 0.35, max: 0.85 },
              delay: 0.06,
              ease: "elastic.out(1, 0.82)",
            },
          },
        });

        gsap.fromTo(
          lines,
          { rotate: -40 },
          {
            rotate: 110,
            ease: "none",
            scrollTrigger: { ...stConfig },
          },
        );

        gsap.to(progressFill, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { ...stConfig },
        });

        for (let i = 0; i < cards.length - 1; i += 1) {
          // Outgoing exits left; incoming enters from the right.
          if (hasMedia) {
            tl.to(mediaSlides[i], { xPercent: -100, duration: 1 }, i);
            tl.to(mediaSlides[i + 1], { xPercent: 0, duration: 1 }, i);
          }
          tl.to(copySlides[i], { xPercent: -100, duration: 1 }, i);
          tl.to(copySlides[i + 1], { xPercent: 0, duration: 1 }, i);
        }
      }, root);

      ScrollTrigger.refresh();
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [cards.length, isInk]);

  if (!cards.length) return null;

  const titleClass = isInk
    ? "font-serif text-[32px] leading-[1.08] tracking-[-0.02em] text-ink sm:text-[30px] md:text-[34px]"
    : "font-serif text-[32px] leading-[1.08] tracking-[-0.02em] text-surface sm:text-[30px] md:text-[34px]";
  const bodyClass = isInk
    ? "mt-3 max-w-md font-serif text-[19px] leading-[1.5] text-ink/85 sm:max-w-lg sm:text-[17px] sm:leading-[1.55] md:text-[18px] [&_strong]:text-ink"
    : "mt-3 max-w-md font-serif text-[19px] leading-[1.5] text-surface/90 sm:max-w-lg sm:text-[17px] sm:leading-[1.55] md:text-[18px] [&_strong]:text-surface";
  const listClass = isInk
    ? "mt-4 list-decimal space-y-2.5 pl-5 font-serif text-[16px] leading-[1.45] text-ink/85 sm:text-[15px] sm:leading-[1.5] md:text-[16px]"
    : "mt-4 list-decimal space-y-2.5 pl-5 font-serif text-[16px] leading-[1.45] text-surface/90 sm:text-[15px] sm:leading-[1.5] md:text-[16px]";
  const numberClass = isInk
    ? "pointer-events-none absolute bottom-0 left-5 z-20 translate-y-[42%] select-none font-dm text-[clamp(7.5rem,44vw,13rem)] leading-none font-normal italic tracking-[-0.06em] text-ink sm:top-1/2 sm:right-20 sm:bottom-auto sm:left-auto sm:translate-x-[8%] sm:-translate-y-1/2 sm:text-[clamp(7rem,42vh,22rem)]"
    : "pointer-events-none absolute bottom-0 left-5 z-20 translate-y-[42%] select-none font-dm text-[clamp(7.5rem,44vw,13rem)] leading-none font-normal italic tracking-[-0.06em] text-surface sm:top-1/2 sm:right-20 sm:bottom-auto sm:left-auto sm:translate-x-[8%] sm:-translate-y-1/2 sm:text-[clamp(7rem,42vh,22rem)]";

  return (
    <div
      ref={rootRef}
      className="relative mx-auto mt-14 w-full max-w-[1200px] sm:mt-16"
    >
      <div
        ref={panelRef}
        className="relative flex h-[calc(100dvh-2.75*var(--site-header-height,6.5rem))] min-h-[280px] w-full flex-col overflow-hidden sm:block"
      >
        {!isInk
          ? cards.map((card, index) => {
              const imageSrc =
                backgroundSrc ?? card.image ?? DEFAULT_BACKGROUND;

              return (
                <div
                  key={`media-${card.title}`}
                  data-capability-media
                  className="absolute inset-0"
                  style={{ zIndex: index + 1 }}
                >
                  <Image
                    src={imageSrc}
                    alt=""
                    fill
                    priority={index === 0}
                    sizes="(max-width: 1200px) 100vw, 1200px"
                    className="object-cover object-center"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-b from-navy via-navy/60 to-navy/30 sm:bg-gradient-to-r sm:from-navy sm:via-navy/55 sm:to-transparent"
                  />
                </div>
              );
            })
          : null}

        <div className="relative z-[25] min-h-0 w-full flex-1 sm:absolute sm:inset-0 sm:flex-none">
          {cards.map((card, index) => (
            <div
              key={`copy-${card.title}`}
              data-capability-copy
              className="absolute inset-0 z-10 flex flex-col justify-center sm:flex-row sm:items-center sm:justify-start"
            >
              <div className="relative z-10 w-full px-5 py-8 sm:px-8 sm:py-14 md:px-12 md:py-16">
                <article
                  className={
                    card.bullets?.length
                      ? "max-w-xl sm:max-w-lg md:max-w-xl"
                      : "max-w-md"
                  }
                >
                  <h3 className={titleClass}>{card.title}</h3>
                  {card.body ? (
                    <p className={bodyClass}>{withEmphasis(card.body)}</p>
                  ) : null}
                  {card.bullets?.length ? (
                    <ol className={listClass}>
                      {card.bullets.map((bullet) => (
                        <li key={bullet} className="pl-1">
                          {withEmphasis(bullet)}
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </article>
              </div>

              <span aria-hidden className={numberClass}>
                {index + 1}
              </span>
            </div>
          ))}
        </div>

        <div className="pointer-events-none relative z-20 h-[min(48vw,260px)] w-full shrink-0 overflow-hidden sm:absolute sm:inset-y-0 sm:right-0 sm:h-auto sm:w-1/3">
          <div
            ref={linesRef}
            aria-hidden
            className="absolute top-1/2 left-1/2 h-[220%] w-[220%] -translate-x-1/2 -translate-y-1/2 will-change-transform"
          >
            <Image
              src="/shared/lineas_surface.svg"
              alt=""
              fill
              sizes="(max-width: 639px) 100vw, 40vw"
              className={`object-cover object-center ${isInk ? "brightness-0" : ""}`}
            />
          </div>
        </div>

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-5 sm:px-8 sm:pb-6 md:px-12 md:pb-7"
          aria-hidden
        >
          <div
            className={`relative h-[2px] w-full ${isInk ? "bg-ink/20" : "bg-surface/25"}`}
          >
            <div
              ref={progressFillRef}
              className={`absolute inset-y-0 left-0 w-full origin-left scale-x-0 will-change-transform ${isInk ? "bg-ink" : "bg-surface"}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function showOnlyFirst(nodes: HTMLElement[], mediaCount: number) {
  nodes.forEach((node, index) => {
    const isFirstMedia = mediaCount > 0 && index === 0;
    const isFirstCopy = index === mediaCount;
    const show = isFirstMedia || isFirstCopy;
    node.style.opacity = show ? "1" : "0";
    node.style.visibility = show ? "visible" : "hidden";
    node.style.transform = show ? "translateX(0%)" : "translateX(100%)";
  });
}
