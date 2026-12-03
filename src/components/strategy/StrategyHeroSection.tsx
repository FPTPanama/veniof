"use client";

import { ArrowRight, CirclePlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Section as SectionData } from "@/content/types";
import type { Locale } from "@/content";
import { HeroGear } from "../home/HeroGear";
import { SectionActions } from "../section-ui";

type BackdropImage = {
  src: string;
  frontSrc?: string;
  /** Zoom-out on hover without swapping to frontSrc. */
  zoomOnHover?: boolean;
  alt?: string;
  role?: string;
  href?: string;
};

type Props = {
  section: SectionData;
  locale: Locale;
  /** When set (e.g. team), replaces the single worker image with a full-bleed column grid. */
  backdropImages?: BackdropImage[];
  /** Strategy layout without the centered worker image (e.g. partner). */
  hideImage?: boolean;
  /** Keep title/subtitle overlay on top of the image grid (partner). */
  showTitleOverlay?: boolean;
  /** Show name/role captions on each grid image. Defaults to true. */
  showImageLabels?: boolean;
  /** Hide the decorative HeroGear. */
  hideGear?: boolean;
};

const DEFAULT_HERO_IMAGE = "/strategy/obrero_dorado.webp";

function TitleWords({ title }: { title: string }) {
  return (
    <>
      {title.split("\n").map((line, lineIndex, lines) => (
        <span key={`${line}-${lineIndex}`} className="block">
          {line.split(/\s+/).map((word, wordIndex, words) => (
            <span key={`${word}-${wordIndex}`} className="inline-block">
              <span
                data-hero-word
                className="inline-block opacity-0 will-change-[transform,opacity,filter]"
              >
                {word}
              </span>
              {wordIndex < words.length - 1 ? "\u00A0" : null}
            </span>
          ))}
          {lineIndex < lines.length - 1 ? <br /> : null}
        </span>
      ))}
    </>
  );
}

/**
 * Strategy page hero — fills the first screen; HeroGear is clipped
 * inside this viewport so it never bleeds into the next section.
 */
export function StrategyHeroSection({
  section,
  locale,
  backdropImages,
  hideImage = false,
  showTitleOverlay = false,
  showImageLabels = true,
  hideGear = false,
}: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const body = section.paragraphs?.[0];
  const quote = section.paragraphs?.[1];
  const quoteBy = section.callout;
  const heroImage = section.image ?? DEFAULT_HERO_IMAGE;
  const useImageGrid = (backdropImages?.length ?? 0) > 0;
  const showWorkerImage = !hideImage && !useImageGrid;
  const showOverlay = !useImageGrid || showTitleOverlay;
  const centerCopy = hideImage || showTitleOverlay;

  useEffect(() => {
    const root = rootRef.current;
    const parallax = parallaxRef.current;
    const title = titleRef.current;
    const copy = copyRef.current;
    if (!root) return;

    const words = title?.querySelectorAll<HTMLElement>("[data-hero-word]");
    const copyTexts = copy?.querySelectorAll<HTMLElement>(
      "[data-hero-copy-text]",
    );
    const gridBlocks = Array.from(
      root.querySelectorAll<HTMLElement>("[data-team-hero-motion]"),
    );
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduce) {
      words?.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
        el.style.filter = "none";
      });
      if (copy) {
        copy.style.opacity = "1";
        copy.style.clipPath = "none";
      }
      copyTexts?.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      gridBlocks.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }

    let alive = true;
    let ctx: { revert: () => void } | undefined;

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { ScrollSmoother }] =
        await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("gsap/ScrollSmoother"),
        ]);
      if (!alive) return;

      gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

      ctx = gsap.context(() => {
        if (parallax) {
          const smoother = ScrollSmoother.get();
          if (smoother) {
            smoother.effects(parallax, { speed: 0.7 });
          } else {
            gsap.fromTo(
              parallax,
              { yPercent: -10 },
              {
                yPercent: 10,
                ease: "none",
                scrollTrigger: {
                  trigger: root,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }
        }

        if (gridBlocks.length) {
          // Left→right (DOM order) with irregular gaps between blocks.
          const gridTl = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: "top 88%",
              end: "bottom top",
              toggleActions: "play reverse play reverse",
            },
          });
          let at = 0.08;
          gridBlocks.forEach((block, index) => {
            if (index > 0) at += 0.1 + Math.random() * 0.32;
            gridTl.fromTo(
              block,
              { xPercent: -28, autoAlpha: 0 },
              {
                xPercent: 0,
                autoAlpha: 1,
                duration: 0.85,
                ease: "power3.out",
              },
              at,
            );
          });
        }

        if (words?.length && title) {
          gsap.fromTo(
            words,
            { y: 64, opacity: 0, filter: "blur(14px)" },
            {
              y: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 0.75,
              ease: "power3.out",
              stagger: 0.07,
              scrollTrigger: {
                trigger: title,
                start: "top 85%",
                end: "bottom top",
                toggleActions: "play reverse play reverse",
              },
            },
          );
        }

        if (copy) {
          const copyTl = gsap.timeline({
            scrollTrigger: {
              trigger: copy,
              start: "top 90%",
              end: "bottom top",
              toggleActions: "play reverse play reverse",
            },
          });

          copyTl.fromTo(
            copy,
            { clipPath: "inset(0 100% 0 0)", opacity: 0 },
            {
              clipPath: "inset(0 0% 0 0)",
              opacity: 1,
              duration: 0.7,
              ease: "power2.out",
            },
          );

          if (copyTexts?.length) {
            copyTl.fromTo(
              copyTexts,
              { x: -28, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                duration: 0.65,
                ease: "power2.out",
                stagger: 0.14,
              },
              "-=0.28",
            );
          }
        }
      }, root);

      ScrollTrigger.refresh();
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative h-[calc(100dvh-var(--site-header-height,6.5rem))] min-h-105 w-full max-w-[100vw] overflow-hidden px-5 max-md:min-h-0 md:px-0"
    >
      <div
        className={`relative mx-auto h-full w-full overflow-hidden ${
          useImageGrid ? "max-w-[1200px]" : "max-w-300"
        }`}
      >
        {useImageGrid ? (
          <div
            ref={parallaxRef}
            data-speed="0.7"
            className="pointer-events-none absolute inset-0 z-0 will-change-transform"
          >
            <div className="absolute inset-0 flex flex-col gap-1.5 overflow-hidden sm:flex-row sm:gap-2 has-[:hover]:[&>*:not(:hover)]:opacity-40">
              {backdropImages!.map((image, index) => {
                const canHoverSwap = Boolean(
                  image.frontSrc && image.frontSrc !== image.src,
                );
                const canZoom =
                  canHoverSwap || Boolean(image.zoomOnHover);
                const hoverSrc = canHoverSwap
                  ? image.frontSrc!
                  : image.src;
                const className =
                  "group relative h-full min-h-0 min-w-0 flex-1 basis-0 overflow-hidden pointer-events-auto opacity-100 transition-[flex-grow,opacity] duration-300 ease-out hover:flex-[1.35] sm:hover:flex-[1.2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

                const photos = (
                  <div
                    data-team-hero-motion
                    className="absolute inset-0 opacity-0 will-change-[transform,opacity]"
                  >
                    <Image
                      src={image.src}
                      alt=""
                      fill
                      priority={index < 2}
                      sizes="(max-width: 639px) 100vw, (max-width: 1200px) 33vw, 400px"
                      className={`object-cover object-top sm:object-center ${
                        canZoom ? "group-hover:opacity-0" : ""
                      }`}
                    />
                    {canZoom ? (
                      <Image
                        src={hoverSrc}
                        alt=""
                        fill
                        sizes="(max-width: 639px) 100vw, (max-width: 1200px) 33vw, 400px"
                        className="object-cover object-top scale-[1.35] opacity-0 transition-transform duration-500 ease-in-out group-hover:scale-100 group-hover:opacity-100 sm:object-center"
                      />
                    ) : null}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[55%] bg-gradient-to-t from-surface from-[12%] via-surface/70 via-[48%] to-transparent sm:h-[42%] sm:from-[15%] sm:via-surface/75 sm:via-[50%]"
                    />
                    {showImageLabels && (image.alt || image.role) ? (
                      <div className="absolute bottom-2 left-2 z-10 max-w-[calc(100%-1rem)] sm:bottom-[10%] sm:left-3">
                        {image.alt ? (
                          <span className="block font-serif text-[13px] leading-snug font-black text-navy sm:text-[16px] md:text-[18px]">
                            {image.alt}
                          </span>
                        ) : null}
                        {image.role ? (
                          <span className="mt-0.5 block text-[10px] font-semibold tracking-wide text-navy/80 sm:mt-1 sm:text-[12px]">
                            {image.role}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );

                if (image.href) {
                  return (
                    <Link
                      key={image.src}
                      href={image.href}
                      aria-label={image.alt}
                      data-team-hero-block={index}
                      className={className}
                    >
                      {photos}
                    </Link>
                  );
                }

                return (
                  <div
                    key={image.src}
                    data-team-hero-block={index}
                    className={className}
                  >
                    {photos}
                  </div>
                );
              })}
            </div>
          </div>
        ) : showWorkerImage ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
          >
            <div className="relative h-[96%] w-full max-md:w-[155%] sm:h-[80%] sm:w-[min(72%,700px)] md:w-[min(62%,760px)]">
              <div
                ref={parallaxRef}
                data-speed="0.7"
                className="absolute inset-0 will-change-transform max-md:border-0 sm:border-b-2 sm:border-gold"
              >
                <Image
                  src={heroImage}
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 768px) 155vw, 760px"
                  className="object-contain object-center max-md:scale-[1.28]"
                />
              </div>
            </div>
          </div>
        ) : null}

        {showOverlay ? (
          <div
            className={`pointer-events-none absolute inset-0 z-2 flex flex-col items-stretch overflow-hidden max-md:pt-4 max-md:pb-5 sm:justify-center ${
              showTitleOverlay ? "px-5 sm:px-8 md:px-12" : ""
            }`}
          >
            {section.title ? (
              <div
                className={
                  showTitleOverlay
                    ? undefined
                    : "relative z-1 flex min-h-0 w-full flex-1 items-center justify-center max-md:px-0 sm:flex-none sm:items-stretch sm:justify-start"
                }
              >
                <h1
                  ref={titleRef}
                  className={`relative z-1 w-full text-center tracking-[-0.015em] font-serif font-light text-navy ${
                    showTitleOverlay
                      ? "self-center text-[34px] leading-[0.98] sm:text-[64px] md:text-[110px]"
                      : "text-[clamp(3.25rem,14vw,5.25rem)] leading-[0.92] sm:self-center sm:text-[80px] sm:leading-[0.98] md:text-[140px]"
                  }`}
                >
                  <TitleWords title={section.title} />
                </h1>
              </div>
            ) : null}

            <div
              className={`relative z-1 flex w-full max-w-136 flex-col self-start ${
                showTitleOverlay
                  ? "mt-5 sm:mt-6"
                  : "max-md:mt-0 sm:mt-6"
              }`}
            >
              {body || quote ? (
                <div
                  ref={copyRef}
                  className={`w-full opacity-0 border-b-2 border-gold will-change-[clip-path,opacity] ${
                    showTitleOverlay
                      ? "p-0"
                      : "bg-surface p-3 sm:p-4"
                  }`}
                >
                  {body ? (
                    <p
                      data-hero-copy-text
                      className={`font-serif text-[16px] leading-[1.45] text-navy opacity-0 will-change-[transform,opacity] sm:text-[21px] sm:leading-[1.5] md:text-[23px] ${
                        centerCopy ? "text-center" : "text-left"
                      }`}
                    >
                      {body}
                    </p>
                  ) : null}
                  {quote ? (
                    <blockquote className={body ? "mt-3 sm:mt-4" : undefined}>
                      <p
                        data-hero-copy-text
                        className="font-serif text-[14px] leading-[1.45] text-navy/85 italic opacity-0 will-change-[transform,opacity] sm:text-[16px] sm:leading-[1.5] md:text-[17px]"
                      >
                        “{quote}”
                      </p>
                      {quoteBy ? (
                        <footer
                          data-hero-copy-text
                          className="mt-2 text-[11px] font-semibold tracking-[0.04em] text-navy uppercase opacity-0 will-change-[transform,opacity] sm:mt-2.5 sm:text-[13px]"
                        >
                          — {quoteBy}
                        </footer>
                      ) : null}
                    </blockquote>
                  ) : null}
                </div>
              ) : null}

              <div
                className={`pointer-events-auto w-full ${
                  showTitleOverlay ? "mt-8 sm:mt-10" : "mt-5 sm:mt-10"
                }`}
              >
                <SectionActions
                  locale={locale}
                  isDark={false}
                  ctas={section.ctas}
                  links={section.links}
                  className="flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-7"
                  ctaClassName="w-full sm:w-auto"
                  linkClassName="w-full sm:w-auto"
                  ctaStartIcon={
                    <CirclePlus aria-hidden className="h-4 w-4 shrink-0" />
                  }
                  ctaEndIcon={
                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
                  }
                  linkVariant="navy"
                  linkEndIcon={
                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
                  }
                />
              </div>
            </div>

            {!hideGear ? (
              <HeroGear
                tone="surface"
                className="absolute top-1/2 left-1/2 z-0 hidden aspect-square w-[min(780px,85vw)] -translate-x-1/2 -translate-y-[10%] sm:block"
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
