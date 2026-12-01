---
name: viof-copy
description: >-
  Rewrites and audits VIOF site copy for clarity, credibility, bilingual
  parity (ES/EN), and investor/partner reach. Use when editing text in
  src/content, team bios, headlines, CTAs, meta descriptions, or when the
  user asks to improve redacción, copy, tono, claridad, SEO o alcance.
---

# VIOF Copy

Improve **site copy** for the Venezuela Infrastructure Opportunity Fund (VIOF): clearer, shorter where needed, more concrete, bilingual, credible to operators and capital.

## When to use

- Rewriting or drafting paragraphs, titles, eyebrows, CTAs, meta, team bios
- User asks for mejor redacción, claridad, tono, alcance, SEO, or “hazlo más entendible”
- Touching files under `src/content/es/` or `src/content/en/`

## Audience and promise

| Audience | What they need to believe fast |
| --- | --- |
| LPs / institutional capital | US governance, OFAC-aware, real operators, not tourism capital |
| Operators / partners | They have built and run heavy assets in Venezuela / US / Guyana |
| Broader web | What VIOF is in one breath; no jargon fog |

**Brand spine (do not dilute):** US-managed fund + deep Venezuelan operating roots; rebuild industrial backbone; from extraction to export; partners who ran the assets.

## Voice

- Confident, operator-led, institutional — never startup hype, never NGO pity
- Concrete nouns: steel, Orinoco, OFAC, fabrication, barges, refineries
- Prefer **we / our** for VIOF; name principals in bios
- Spanish and English are **peer originals**, not literal calques — match meaning and punch, not word order

## Clarity rules

1. **One idea per sentence** when density is high (bios, strategy).
2. **Lead with the claim**, then proof (years, roles, assets, geography).
3. Cut throat-clearing: “nos dedicamos a”, “en el marco de”, “it is important to note”.
4. Replace vague intensifiers (“robusto”, “integral”, “world-class”) with facts.
5. Keep **bold** only for place names, fund name, or true stress words already used in content patterns.
6. Titles: short, serif-friendly; line breaks (`\n`) only when the layout already uses them.
7. CTAs: verb + outcome (“Trabaje con nosotros”, “Partner with us”) — no cleverness.

## Reach / performance (without spam SEO)

- **metaTitle / metaDescription**: human first; include VIOF + Venezuela + fund/infrastructure where natural; ≤ ~155 chars on metaDescription when possible.
- **First screen / first paragraph**: answer what VIOF is and why it is different.
- **Scannable**: short paragraphs; bullets for lists of proof; bios: lead line = who + years + domains.
- **Unique value early**: US structure + on-the-ground Venezuela ops in the same breath when the section allows.
- Do not keyword-stuff; do not invent awards, AUM, or returns.

## Fidelity and compliance

- Do **not** invent credentials, deals, dollar figures, or titles. Edit only what sources already claim in `src/content` or what the user supplies.
- Keep sanctions / OFAC / US-person framing careful and factual; no legal promises.
- If a cut would drop a material fact (geography, role, company type), keep the fact and shorten elsewhere.

## Workflow

1. Read the current ES and EN strings for that block (both locales if the page is bilingual).
2. Identify job of the block: hero / proof / bio lead / bio body / credentials / CTA / meta.
3. Draft improved copy in the **locale the user is editing**; mirror into the other locale unless told otherwise.
4. Show a short **before → after** for the key lines (not the whole page) when rewriting.
5. Write into the content files under `src/content/{es,en}/` — do not leave copy only in chat if the user wants it shipped.
6. Preserve content shape: same fields (`title`, `paragraphs[]`, `credentials[]`, etc.) unless the user asks to restructure.

## Block-specific guidance

| Block | Target |
| --- | --- |
| Hero title | One claim; break lines for layout only |
| Hero / section body | 1–3 sentences; first sentence must stand alone |
| Team **lead** (with name) | Who + years + domains; one breath; no CV dump |
| Team **body** | Chronology or proof clusters; split across columns without repeating the lead |
| Credentials | Dense, parallel list items; school / degree / honor — no prose |
| Cards / bullets | One proof per bullet; start with the asset or capability |

## Anti-patterns

- Soft marketing: “passion”, “journey”, “ecosystem”, “synergy”
- Fake precision: “best-in-class”, “unprecedented”, “unique opportunity” without proof
- Wall of comma-spliced clauses in bios (split or cut)
- EN that reads like translated ES legalese (or the reverse)
- Changing meaning to sound punchier

## Output checklist

- [ ] Claim is clear in the first sentence
- [ ] Proof kept; no new facts invented
- [ ] ES and EN parity (if both touched)
- [ ] Fits the UI slot (lead vs column body vs credentials)
- [ ] Meta length sane when meta changed

## Examples

See [examples.md](examples.md) for before/after patterns.
