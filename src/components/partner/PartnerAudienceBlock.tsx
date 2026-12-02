"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import type { PartnerAudience } from "@/content";
import { pagePath, type Locale } from "@/content";
import { ButtonLink } from "../ButtonLink";

type Props = {
  audience: PartnerAudience;
  locale: Locale;
  /** 0-based column for the ink image (matches hero order). */
  index: number;
  total?: number;
};

const AUDIENCE_INK: Record<string, string> = {
  investors: "/partner/inversionistas_ink.webp",
  government: "/partner/gobierno_ink.webp",
  operators: "/partner/socios_ink.webp",
};

function IdentityBlock({ audience }: { audience: PartnerAudience }) {
  return (
    <div>
      <h2 className="font-serif text-[28px] leading-tight font-black text-ink sm:text-[32px] md:text-[36px]">
        {audience.title}
      </h2>
      <p className="mt-4 font-serif text-[15px] leading-[1.7] text-slate sm:text-[16px] md:text-[17px]">
        {audience.body}
      </p>
    </div>
  );
}

function ExpectBlock({ audience }: { audience: PartnerAudience }) {
  return (
    <div>
      <div className="text-[16px] font-semibold tracking-wide text-ink sm:text-[17px] md:text-[18px]">
        {audience.expectLabel}
      </div>
      <ul className="mt-4 space-y-3">
        {audience.bullets.map((bullet) => (
          <li
            key={bullet}
            className="font-serif text-[14px] leading-[1.55] font-black text-ink sm:text-[15px] md:text-[16px]"
          >
            {bullet}
          </li>
        ))}
      </ul>

      {audience.disclaimer || audience.counselNote ? (
        <div className="mt-5 space-y-2">
          {audience.disclaimer ? (
            <p className="text-[13px] leading-[1.5] text-slate">
              {audience.disclaimer}
            </p>
          ) : null}
          {audience.counselNote ? (
            <span className="inline-block text-[11px] font-semibold tracking-[0.02em] text-slate">
              {audience.counselNote}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function buildCopyPanels(
  audience: PartnerAudience,
  locale: Locale,
  slotCount: number,
): ReactNode[] {
  if (slotCount <= 0) return [];

  const panels: ReactNode[] = Array.from({ length: slotCount }, () => null);
  const cta = (
    <div className="mt-8">
      <ButtonLink
        href={pagePath(locale, audience.ctaHref)}
        className="min-h-[48px] w-full justify-center px-6 text-[15px]"
      >
        {audience.ctaLabel}
      </ButtonLink>
    </div>
  );

  if (slotCount === 1) {
    panels[0] = (
      <>
        <IdentityBlock audience={audience} />
        <div className="mt-8">
          <ExpectBlock audience={audience} />
        </div>
        {cta}
      </>
    );
    return panels;
  }

  panels[0] = <IdentityBlock audience={audience} />;
  panels[1] = (
    <>
      <ExpectBlock audience={audience} />
      {cta}
    </>
  );

  return panels;
}

export function PartnerAudienceBlock({
  audience,
  locale,
  index,
  total = 3,
}: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const imageIndex = Math.min(Math.max(index, 0), total - 1);
  const inkSrc = AUDIENCE_INK[audience.id];
  const freeIndexes = Array.from({ length: total }, (_, i) => i).filter(
    (i) => i !== imageIndex,
  );
  const copyPanels = buildCopyPanels(audience, locale, freeIndexes.length);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const blocks = root.querySelectorAll<HTMLElement>("[data-partner-block]");
    if (!blocks.length) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      blocks.forEach((el) => {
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
        gsap.fromTo(
          blocks,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power2.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: root,
              start: "top 78%",
              end: "bottom top",
              toggleActions: "play reverse play reverse",
            },
          },
        );

        const parallax = root.querySelector<HTMLElement>(
          "[data-partner-portrait-parallax]",
        );
        if (parallax) {
          const smoother = ScrollSmoother.get();
          if (smoother) {
            smoother.effects(parallax, { speed: 0.9 });
          } else {
            gsap.fromTo(
              parallax,
              { yPercent: -5 },
              {
                yPercent: 5,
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
      }, root);

      ScrollTrigger.refresh();
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [audience.id]);

  return (
    <article
      ref={rootRef}
      id={audience.id}
      className="grid scroll-mt-28 grid-cols-1 gap-6 py-10 sm:gap-2 md:grid-cols-3 md:gap-1.5 md:py-14"
    >
      {Array.from({ length: total }, (_, column) => {
        if (column === imageIndex) {
          return (
            <div
              key={`portrait-${audience.id}`}
              data-partner-block
              className="relative min-h-[min(56vh,32rem)] overflow-hidden bg-surface opacity-0 will-change-[transform,opacity] md:min-h-[min(72vh,40rem)]"
            >
              <div
                data-partner-portrait-parallax
                data-speed="0.9"
                className="absolute inset-x-0 -top-[6%] h-[112%] will-change-transform"
              >
                {inkSrc ? (
                  <Image
                    src={inkSrc}
                    alt={audience.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-center"
                  />
                ) : null}
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[42%] bg-gradient-to-t from-surface from-[15%] via-surface/75 via-[50%] to-transparent"
              />
            </div>
          );
        }

        const panel = copyPanels[freeIndexes.indexOf(column)];
        return (
          <div
            key={`copy-${audience.id}-${column}`}
            data-partner-block
            className="flex min-w-0 flex-col justify-center px-1 py-2 opacity-0 will-change-[transform,opacity] sm:px-2 md:px-3"
          >
            {panel}
          </div>
        );
      })}
    </article>
  );
}
