"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Section as SectionData } from "@/content/types";
import { SectionEyebrow, sectionColors } from "../section-ui";

type Props = {
  section: SectionData;
};

const LINES_SRC = "/projects/lines_cruz.svg";

function TitleWords({ title }: { title: string }) {
  return (
    <>
      {title.split(/\s+/).map((word, index, words) => (
        <span key={`${word}-${index}`} className="inline-block">
          <span
            data-origin-word
            className="inline-block opacity-0 will-change-[transform,opacity,filter]"
          >
            {word}
          </span>
          {index < words.length - 1 ? "\u00A0" : null}
        </span>
      ))}
    </>
  );
}

/** Centered origination line — strategy-hero title scale, words enter on scroll. */
export function ProjectsOriginationSection({ section }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const colors = sectionColors(section.variant ?? "light");

  useEffect(() => {
    const root = rootRef.current;
    const title = titleRef.current;
    const parallax = parallaxRef.current;
    if (!root || !title || !section.title) return;

    const words = title.querySelectorAll<HTMLElement>("[data-origin-word]");
    if (!words.length) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      words.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
        el.style.filter = "none";
      });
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
        gsap.fromTo(
          words,
          { y: 36, opacity: 0, filter: "blur(10px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.06,
            scrollTrigger: {
              trigger: title,
              start: "top 85%",
              end: "bottom top",
              toggleActions: "play reverse play reverse",
            },
          },
        );

        // Grow real width/height from center (not scale) so it expands evenly.
        if (parallax) {
          gsap.set(parallax, {
            left: "50%",
            top: "50%",
            xPercent: -50,
            yPercent: -50,
          });

          gsap.fromTo(
            parallax,
            { width: "110%", height: "110%" },
            {
              width: "168%",
              height: "168%",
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
      }, root);

      ScrollTrigger.refresh();
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [section.title]);

  if (!section.title) return null;

  return (
    <section
      ref={rootRef}
      className="bg-surface px-5 py-14 sm:px-6 sm:py-20 md:px-14 md:py-24"
    >
      <div className="relative isolate mx-auto w-full max-w-[1200px] overflow-hidden px-5 py-12 sm:px-8 sm:py-16 md:px-10 md:py-20">
        <div
          ref={parallaxRef}
          aria-hidden
          className="pointer-events-none absolute z-0 h-[110%] w-[110%] will-change-[width,height,transform]"
        >
          <Image
            src={LINES_SRC}
            alt=""
            fill
            sizes="(max-width: 1200px) 170vw, 2000px"
            className="object-cover object-center opacity-40"
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[880px] flex-col items-center text-center">
          {section.eyebrow ? (
            <SectionEyebrow
              colorClass={colors.eyebrow}
              className="justify-center"
            >
              {section.eyebrow}
            </SectionEyebrow>
          ) : null}
          <h2
            ref={titleRef}
            className="relative self-center text-center font-serif font-light text-[56px] leading-[1.05] tracking-[-0.015em] text-navy md:text-[70px] md:leading-[0.98]"
          >
            <TitleWords title={section.title} />
          </h2>
        </div>
      </div>
    </section>
  );
}
