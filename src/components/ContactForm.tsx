"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { getSite, type Locale } from "@/content";
import { FormSelect } from "./FormSelect";

type Props = {
  locale: Locale;
};

type Status = "idle" | "sending" | "success" | "error";

const inputClass =
  "mt-1.5 w-full border border-line bg-surface px-3 py-2.5 text-[14px] text-ink outline-none transition focus:border-gold sm:mt-2 sm:py-2.5 sm:text-[15px]";

export function ContactForm({ locale }: Props) {
  const site = getSite(locale);
  const { contact } = site;
  const rootRef = useRef<HTMLElement>(null);
  const thankYouRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [role, setRole] = useState("");

  useEffect(() => {
    const root = rootRef.current;
    if (!root || status === "success") return;

    const blocks = root.querySelectorAll<HTMLElement>("[data-contact-block]");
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
            stagger: 0.08,
            scrollTrigger: {
              trigger: root,
              start: "top 80%",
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
  }, [status]);

  useEffect(() => {
    if (status !== "success") return;
    const panel = thankYouRef.current;
    if (!panel) return;

    const blocks = panel.querySelectorAll<HTMLElement>("[data-thank-you-block]");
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
      const { gsap } = await import("gsap");
      if (!alive) return;

      ctx = gsap.context(() => {
        gsap.fromTo(
          blocks,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power2.out",
            stagger: 0.1,
          },
        );
      }, panel);
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [status]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    if (!data.get("ack")) {
      setStatus("error");
      return;
    }

    if (!role) {
      setStatus("error");
      return;
    }

    const payload = {
      fullName: String(data.get("fullName") || ""),
      organization: String(data.get("organization") || ""),
      email: String(data.get("email") || ""),
      country: String(data.get("country") || ""),
      role,
      message: String(data.get("message") || ""),
      ack: true,
    };

    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("send_failed");
      }

      setRole("");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  function resetForm() {
    setStatus("idle");
    setRole("");
  }

  if (status === "success") {
    return (
      <section
        id="contact"
        ref={rootRef}
        className="flex min-h-[calc(100dvh-var(--site-header-height,6.5rem))] w-full items-stretch bg-surface px-5 py-8 md:px-0 md:py-10"
      >
        <div
          ref={thankYouRef}
          className="mx-auto flex w-full max-w-[720px] flex-col justify-center"
          role="status"
          aria-live="polite"
        >
          <div
            data-thank-you-block
            className="mb-3 flex items-center gap-3.5 opacity-0"
          >
            <span className="h-px w-9 bg-gold" aria-hidden />
            <span className="text-[15px] font-semibold text-ink">
              {contact.thankYou.eyebrow}
            </span>
          </div>
          <h1
            data-thank-you-block
            className="max-w-[20ch] font-serif text-[36px] font-normal leading-[1.1] tracking-[-0.01em] text-ink opacity-0 sm:text-[44px] md:text-[52px]"
          >
            {contact.thankYou.title}
          </h1>
          <p
            data-thank-you-block
            className="mt-4 max-w-[42ch] text-[16px] leading-[1.55] text-slate opacity-0 sm:text-[17px]"
          >
            {contact.thankYou.body}
          </p>
          <div data-thank-you-block className="mt-8 opacity-0">
            <button
              type="button"
              onClick={resetForm}
              className="hero-cta inline-flex min-h-11 items-center justify-between gap-2.5 border-2 border-navy bg-transparent px-7 text-[15px] font-semibold tracking-wide text-navy transition hover:bg-navy/5"
            >
              {contact.thankYou.cta}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="contact"
      ref={rootRef}
      className="flex min-h-[calc(100dvh-var(--site-header-height,6.5rem))] w-full items-stretch bg-surface px-5 py-8 md:px-0 md:py-10"
    >
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-stretch gap-8 lg:grid-cols-2 lg:gap-10 xl:gap-14">
        <div
          data-contact-block
          className="flex min-w-0 flex-col justify-center opacity-0 will-change-[transform,opacity] lg:pr-4"
        >
          <div className="mb-3 flex items-center gap-3.5">
            <span className="h-px w-9 bg-gold" aria-hidden />
            <span className="text-[15px] font-semibold text-ink">
              {contact.eyebrow}
            </span>
          </div>
          <h1 className="max-w-[22ch] font-serif text-[36px] font-normal leading-[1.1] tracking-[-0.01em] text-ink sm:text-[44px] md:text-[52px]">
            {contact.title}
          </h1>
          <p className="mt-4 max-w-[36ch] text-[16px] leading-[1.55] text-slate sm:text-[17px]">
            {contact.subtitle}
          </p>
        </div>

        <div className="flex min-w-0 flex-col justify-center">
          <form
            className="flex w-full flex-col"
            onSubmit={onSubmit}
            noValidate
          >
            <div
              data-contact-block
              className="grid gap-3 opacity-0 will-change-[transform,opacity] sm:grid-cols-2 sm:gap-x-4 sm:gap-y-3.5"
            >
              <label className="block text-[12px] font-semibold text-ink sm:text-[13px]">
                {contact.fields.fullName}
                <input
                  className={inputClass}
                  name="fullName"
                  type="text"
                  required
                  autoComplete="name"
                />
              </label>
              <label className="block text-[12px] font-semibold text-ink sm:text-[13px]">
                {contact.fields.organization}
                <input
                  className={inputClass}
                  name="organization"
                  type="text"
                  autoComplete="organization"
                />
              </label>
              <label className="block text-[12px] font-semibold text-ink sm:text-[13px]">
                {contact.fields.email}
                <input
                  className={inputClass}
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                />
              </label>
              <label className="block text-[12px] font-semibold text-ink sm:text-[13px]">
                {contact.fields.country}
                <input
                  className={inputClass}
                  name="country"
                  type="text"
                  autoComplete="country-name"
                />
              </label>
            </div>

            <div
              data-contact-block
              className="mt-3.5 opacity-0 will-change-[transform,opacity]"
            >
              <span className="block text-[12px] font-semibold text-ink sm:text-[13px]">
                {contact.fields.role}
              </span>
              <FormSelect
                name="role"
                className="mt-1.5 sm:mt-2"
                value={role}
                onChange={setRole}
                placeholder={contact.fields.rolePlaceholder}
                required
                aria-label={contact.fields.role}
                options={contact.roleOptions.map((option) => ({
                  value: option,
                  label: option,
                }))}
              />
            </div>

            <label
              data-contact-block
              className="mt-3.5 block text-[12px] font-semibold text-ink opacity-0 will-change-[transform,opacity] sm:text-[13px]"
            >
              {contact.fields.message}
              <textarea
                className={`${inputClass} min-h-[72px] resize-y sm:min-h-[88px]`}
                name="message"
                required
                rows={3}
              />
            </label>

            <label
              data-contact-block
              className="mt-4 flex items-start gap-3 text-[12.5px] leading-[1.45] text-slate opacity-0 will-change-[transform,opacity] sm:text-[13px]"
            >
              <input
                className="mt-0.5 h-4 w-4 shrink-0 accent-gold"
                name="ack"
                type="checkbox"
                required
              />
              <span>{contact.fields.ack}</span>
            </label>

            <div
              data-contact-block
              className="opacity-0 will-change-[transform,opacity]"
            >
              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center bg-gold px-7 text-[15px] font-semibold text-navy transition hover:brightness-105 disabled:opacity-60 sm:mt-6 sm:w-auto"
              >
                {status === "sending" ? contact.sending : contact.submit}
              </button>

              {status === "error" ? (
                <p
                  className="mt-3 text-[14px] font-semibold text-navy"
                  role="alert"
                >
                  {contact.error}
                </p>
              ) : null}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
