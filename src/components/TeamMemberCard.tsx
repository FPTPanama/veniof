"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import type { TeamMember } from "@/content";

type Props = {
  member: TeamMember;
  /** 0-based column that matches this member in the team hero grid. */
  index: number;
  total?: number;
};

function withEmphasis(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (!part.startsWith("**")) return part;
    return <strong key={index}>{part.slice(2, -2)}</strong>;
  });
}

function IdentityBlock({ member }: { member: TeamMember }) {
  return (
    <div>
      <h3 className="font-serif text-[28px] leading-tight font-black text-ink sm:text-[32px] md:text-[36px]">
        {member.name}
      </h3>
      <div className="mt-2 text-[13px] font-semibold tracking-wide text-ink sm:text-[14px]">
        {member.role}
      </div>
    </div>
  );
}

function ParagraphsBlock({ paragraphs }: { paragraphs: string[] }) {
  if (!paragraphs.length) return null;
  return (
    <div className="space-y-5">
      {paragraphs.map((paragraph) => (
        <p
          key={paragraph.slice(0, 48)}
          className="font-serif text-[15px] leading-[1.7] text-slate sm:text-[16px] md:text-[17px] [&_strong]:text-ink"
        >
          {withEmphasis(paragraph)}
        </p>
      ))}
    </div>
  );
}

function CredentialsBlock({ credentials }: { credentials: string[] }) {
  if (!credentials.length) return null;
  return (
    <ul className="space-y-3">
      {credentials.map((item) => (
        <li
          key={item}
          className="font-serif text-[14px] leading-[1.5] font-black text-ink sm:text-[15px] md:text-[16px] [&_strong]:text-ink"
        >
          {withEmphasis(item)}
        </li>
      ))}
    </ul>
  );
}

/**
 * Free columns, left → right:
 * 1) name + credentials only
 * rest) full bio paragraphs (including former lead), split across slots
 */
function buildCopyPanels(member: TeamMember, slotCount: number): ReactNode[] {
  if (slotCount <= 0) return [];

  const bodyParagraphs = member.paragraphs;
  const panels: ReactNode[] = Array.from({ length: slotCount }, () => null);

  panels[0] = (
    <>
      <IdentityBlock member={member} />
      {member.credentials.length ? (
        <div className="mt-8">
          <CredentialsBlock credentials={member.credentials} />
        </div>
      ) : null}
    </>
  );

  if (slotCount === 1) {
    if (bodyParagraphs.length) {
      panels[0] = (
        <>
          {panels[0]}
          <div className="mt-6">
            <ParagraphsBlock paragraphs={bodyParagraphs} />
          </div>
        </>
      );
    }
    return panels;
  }

  const bodySlots = slotCount - 1;
  if (bodySlots === 1) {
    panels[1] = <ParagraphsBlock paragraphs={bodyParagraphs} />;
    return panels;
  }

  const chunkSize = Math.ceil(bodyParagraphs.length / bodySlots) || 1;
  for (let i = 0; i < bodySlots; i += 1) {
    const start = i * chunkSize;
    const chunk = bodyParagraphs.slice(start, start + chunkSize);
    panels[i + 1] = <ParagraphsBlock paragraphs={chunk} />;
  }

  return panels;
}

export function TeamMemberCard({ member, index, total = 4 }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const portraitIndex = Math.min(Math.max(index, 0), total - 1);
  const heroSrc = member.imageHeroSrc ?? member.imageSrc;
  const freeIndexes = Array.from({ length: total }, (_, i) => i).filter(
    (i) => i !== portraitIndex,
  );
  const copyPanels = buildCopyPanels(member, freeIndexes.length);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const blocks = root.querySelectorAll<HTMLElement>("[data-team-block]");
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
          "[data-team-portrait-parallax]",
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
  }, [member.slug]);

  return (
    <article
      ref={rootRef}
      id={member.slug}
      className="grid scroll-mt-28 grid-cols-1 gap-1.5 py-10 sm:grid-cols-4 sm:gap-2 md:py-14"
    >
      {Array.from({ length: total }, (_, column) => {
        if (column === portraitIndex) {
          return (
            <div
              key={`portrait-${member.slug}`}
              data-team-block
              className="relative min-h-[min(52vh,28rem)] overflow-hidden bg-surface opacity-0 will-change-[transform,opacity] max-sm:order-first sm:min-h-[min(72vh,40rem)]"
            >
              <div
                data-team-portrait-parallax
                data-speed="0.9"
                className="absolute inset-x-0 -top-[6%] h-[112%] will-change-transform"
              >
                {heroSrc ? (
                  <Image
                    src={heroSrc}
                    alt={member.name}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1200px) 25vw, 300px"
                    className="object-cover object-top sm:object-center"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-end justify-center p-4">
                    <span className="border border-dashed border-gold bg-white px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] text-gold-dark">
                      {member.portraitLabel}
                    </span>
                  </div>
                )}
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
            key={`copy-${member.slug}-${column}`}
            data-team-block
            className="flex min-w-0 flex-col justify-center px-1 py-2 opacity-0 will-change-[transform,opacity] sm:px-2 md:px-3"
          >
            {panel}
          </div>
        );
      })}
    </article>
  );
}
