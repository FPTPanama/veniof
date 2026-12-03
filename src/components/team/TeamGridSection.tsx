"use client";

import { useEffect, useRef } from "react";
import type { Section as SectionData } from "@/content/types";
import {
  SectionEyebrow,
  sectionColors,
  titleSizeClass,
  variantClass,
} from "../section-ui";

type Props = {
  section: SectionData;
};

function titleWithBreaks(title: string) {
  return title.split("\n").map((line, index, lines) => (
    <span key={`${line}-${index}`}>
      {line}
      {index < lines.length - 1 ? <br /> : null}
    </span>
  ));
}

function withEmphasis(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (!part.startsWith("**")) return part;
    return <strong key={index}>{part.slice(2, -2)}</strong>;
  });
}

function chunkParagraphs(paragraphs: string[], slots: number): string[][] {
  if (slots <= 1) return [paragraphs];
  if (!paragraphs.length) return Array.from({ length: slots }, () => []);

  const size = Math.ceil(paragraphs.length / slots) || 1;
  return Array.from({ length: slots }, (_, i) =>
    paragraphs.slice(i * size, i * size + size),
  );
}

function splitBody(paragraphs: string[]): [string[], string[]] {
  const [left = [], right = []] = chunkParagraphs(paragraphs, 2);
  return [left, right];
}

export function TeamGridSection({ section }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const variant = section.variant ?? "navy";
  const colors = sectionColors(variant);
  const shell = variantClass[variant];
  const TitleTag = section.titleAs === "h1" ? "h1" : "h2";
  const titleSize = titleSizeClass(section.titleAs ?? "h2");
  const paragraphs = section.paragraphs ?? [];
  const hasHeading = Boolean(section.eyebrow || section.title);
  const [leftBody, rightBody] = splitBody(paragraphs);
  const bodyOnlyColumns = hasHeading
    ? null
    : chunkParagraphs(paragraphs, 3);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const blocks = root.querySelectorAll<HTMLElement>("[data-team-grid-block]");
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
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (!alive) return;

      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        gsap.fromTo(
          blocks,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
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
      }, root);

      ScrollTrigger.refresh();
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [section.title, section.eyebrow, paragraphs.length]);

  const bodyClass = `text-pretty font-serif text-[17px] leading-[1.65] md:text-[18px] ${colors.body} [&_strong]:text-ink`;

  return (
    <section
      ref={rootRef}
      className={`px-5 py-14 md:px-0 md:py-20 ${shell}`}
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 md:grid-cols-3 md:gap-2">
        {bodyOnlyColumns ? (
          bodyOnlyColumns.map((column, columnIndex) => (
            <div
              key={`body-${columnIndex}`}
              data-team-grid-block
              className="min-w-0 space-y-5 px-0 opacity-0 will-change-[transform,opacity] md:px-3"
            >
              {column.map((p) => (
                <p key={p.slice(0, 48)} className={bodyClass}>
                  {withEmphasis(p)}
                </p>
              ))}
            </div>
          ))
        ) : (
          <>
            <div
              data-team-grid-block
              className="min-w-0 opacity-0 will-change-[transform,opacity]"
            >
              {section.eyebrow ? (
                <SectionEyebrow colorClass={colors.eyebrow}>
                  {section.eyebrow}
                </SectionEyebrow>
              ) : null}
              {section.title ? (
                <TitleTag
                  className={`mt-3 text-balance font-serif font-normal ${titleSize} ${colors.title}`}
                >
                  {titleWithBreaks(section.title)}
                </TitleTag>
              ) : null}
            </div>

            <div
              data-team-grid-block
              className="min-w-0 space-y-5 px-0 opacity-0 will-change-[transform,opacity] md:px-3"
            >
              {leftBody.map((p) => (
                <p key={p.slice(0, 48)} className={bodyClass}>
                  {withEmphasis(p)}
                </p>
              ))}
            </div>

            <div
              data-team-grid-block
              className="min-w-0 space-y-5 px-0 opacity-0 will-change-[transform,opacity] md:px-3"
            >
              {rightBody.map((p) => (
                <p key={p.slice(0, 48)} className={bodyClass}>
                  {withEmphasis(p)}
                </p>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
