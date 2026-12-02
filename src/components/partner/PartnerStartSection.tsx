"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { SectionShell, titleSizeClass } from "../section-ui";

type Props = {
  title: string;
  body: string;
  email: string;
  copyLabel: string;
  copiedLabel: string;
};

export function PartnerStartSection({
  title,
  body,
  email,
  copyLabel,
  copiedLabel,
}: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <SectionShell variant="muted">
      <h2
        className={`max-w-[720px] text-balance font-serif font-normal ${titleSizeClass("h2")} text-ink`}
      >
        {title}
      </h2>
      <p className="mt-5 text-[17px] text-slate">{body}</p>

      <div className="relative mt-8 inline-flex flex-col items-start">
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : copyLabel}
          className="inline-flex min-h-11 items-center gap-2.5 text-[16px] font-semibold text-ink underline decoration-gold decoration-1 underline-offset-4 transition hover:text-gold-dark sm:text-[18px]"
        >
          <span>{email}</span>
          {copied ? (
            <Check aria-hidden className="h-4 w-4 shrink-0" />
          ) : (
            <Copy aria-hidden className="h-4 w-4 shrink-0" />
          )}
        </button>

        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none absolute top-full left-0 z-10 mt-3 flex items-center gap-2 bg-navy px-3.5 py-2 text-[13px] font-semibold tracking-wide text-white shadow-sm transition-[opacity,transform] duration-200 ease-out ${
            copied
              ? "translate-y-0 opacity-100"
              : "translate-y-1 opacity-0"
          }`}
        >
          <Check aria-hidden className="h-3.5 w-3.5 shrink-0 text-gold" />
          {copiedLabel}
        </div>
      </div>
    </SectionShell>
  );
}
