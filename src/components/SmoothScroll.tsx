"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { ScrollSmoother as ScrollSmootherInstance } from "gsap/ScrollSmoother";

type Props = {
  header: React.ReactNode;
  children: React.ReactNode;
};

/** Desktop with a real pointer. Phones keep native scroll so Chrome gestures work. */
const DESKTOP_SMOOTH_QUERY =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function SmoothScroll({ header, children }: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const smootherRef = useRef<ScrollSmootherInstance | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const headerEl = wrapper?.querySelector<HTMLElement>("[data-site-header]");
    if (!headerEl) return;

    const syncHeaderHeight = () => {
      document.documentElement.style.setProperty(
        "--site-header-height",
        `${headerEl.offsetHeight}px`,
      );
    };

    syncHeaderHeight();
    const observer = new ResizeObserver(syncHeaderHeight);
    observer.observe(headerEl);

    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--site-header-height");
    };
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    let alive = true;
    let revert: (() => void) | undefined;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      const { ScrollSmoother } = await import("gsap/ScrollSmoother");
      if (!alive) return;

      gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

      const mm = gsap.matchMedia();
      mm.add(DESKTOP_SMOOTH_QUERY, () => {
        const headerEl = wrapper.querySelector<HTMLElement>("[data-site-header]");

        const syncOffset = () => {
          content.style.paddingTop = headerEl ? `${headerEl.offsetHeight}px` : "";
        };

        document.documentElement.classList.add("has-smooth-scroll");
        syncOffset();

        const smoother = ScrollSmoother.create({
          wrapper,
          content,
          smooth: 1.2,
          effects: true,
          smoothTouch: false,
        });
        smootherRef.current = smoother;

        const observer = headerEl ? new ResizeObserver(syncOffset) : null;
        if (headerEl) observer?.observe(headerEl);

        const hash = window.location.hash;
        if (hash) {
          const target = document.getElementById(decodeURIComponent(hash.slice(1)));
          if (target) smoother.scrollTo(target, false, "top 120px");
        }

        return () => {
          observer?.disconnect();
          smoother.kill();
          if (smootherRef.current === smoother) smootherRef.current = null;
          content.style.paddingTop = "";
          document.documentElement.classList.remove("has-smooth-scroll");
        };
      });

      revert = () => mm.revert();
    })();

    return () => {
      alive = false;
      revert?.();
    };
  }, []);

  useEffect(() => {
    const scrollToTarget = (
      target: HTMLElement | number,
      animate: boolean,
    ) => {
      const smoother = smootherRef.current;
      if (smoother) {
        smoother.scrollTo(target, animate, "top 120px");
        return;
      }

      if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: animate ? "smooth" : "auto" });
        return;
      }

      target.scrollIntoView({
        behavior: animate ? "smooth" : "auto",
        block: "start",
      });
    };

    const scrollToHash = (animate: boolean) => {
      const hash = window.location.hash;
      if (!hash) {
        const smoother = smootherRef.current;
        if (smoother) {
          smoother.scrollTo(0, false);
          smoother.refresh();
        }
        return;
      }

      const target = document.getElementById(
        decodeURIComponent(hash.slice(1)),
      );
      if (!target) return;
      scrollToTarget(target, animate);
    };

    const normalizePath = (path: string) =>
      path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;

    const onSamePageHashClick = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const url = new URL(anchor.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        normalizePath(url.pathname) !== normalizePath(window.location.pathname) ||
        url.search !== window.location.search ||
        !url.hash
      ) {
        return;
      }

      const target = document.getElementById(
        decodeURIComponent(url.hash.slice(1)),
      );
      if (!target) return;

      // Capture before Next.js Link / native hash jump.
      event.preventDefault();
      event.stopPropagation();
      if (typeof event.stopImmediatePropagation === "function") {
        event.stopImmediatePropagation();
      }

      if (window.location.hash !== url.hash) {
        window.history.pushState(
          null,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        );
      }

      // Let ScrollSmoother settle after any browser hash attempt.
      requestAnimationFrame(() => {
        scrollToTarget(target, true);
      });
    };

    const frame = requestAnimationFrame(() => scrollToHash(true));
    const onHashChange = () => scrollToHash(true);
    const onPopState = () => scrollToHash(true);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onSamePageHashClick, true);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onSamePageHashClick, true);
    };
  }, [pathname]);

  return (
    <div id="smooth-wrapper" ref={wrapperRef} className="flex min-h-full flex-1 flex-col">
      {header}
      <div
        id="smooth-content"
        ref={contentRef}
        className="flex min-h-full flex-1 flex-col"
      >
        {children}
      </div>
    </div>
  );
}
