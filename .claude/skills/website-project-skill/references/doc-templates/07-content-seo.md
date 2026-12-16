# Template: 07 · Content & SEO

Lead: Brand, Content & SEO · With: UI/UX, Product Lead · Write it after docs 04 and 03, because it gives words to every SCR and to every API error code. The panel phases copy this text into the screens word for word, so write final copy, not descriptions of copy.

```markdown
# <Project> — Content & SEO
<header line>

## 1. Brand voice
- Name · tagline · one-sentence value proposition (D- IDs).
- Tone: 3 adjectives, plus 3 do / don't pairs.
- Language(s): <English / Bangla / both> (D-0xx). Formats: `৳1,500`, `12 Dec 2026`, phone `01XXXXXXXXX`.
- Glossary: the exact word used for each key concept (e.g. "tutor", never "teacher"), in every language used.

## 2. SEO (public routes only)
| SCR | Route | Primary keyword | Title (≤ 60 chars) | Meta description (≤ 155 chars) | H1 | Index? |
| SCR-001 | `/` | home tutor dhaka | … | … | … | yes |
Technical: indexable routes pre-rendered at build time (meta and OG tags in the served HTML), `sitemap.xml` (indexable routes only), `robots.txt`, canonical URLs, `<html lang>`, OG image (1200×630) per route group, JSON-LD type <Organization / Product / LocalBusiness / none>.

## 3. Page copy
<One block per SCR, grouped by PNL. Public pages get full section copy. Panel pages get page title, intro line, table/column labels where non-obvious, primary CTA, empty state and error state.>
### PNL-01 · <panel name>
**SCR-001 Home**
- Hero: headline · sub-headline · primary CTA · secondary CTA
- <section>: heading · 1–3 lines · CTA
- Empty / error: <exact text, or "n/a: static page">

## 4. Microcopy
| Key | Where | Text |
| btn.save | all forms | Save changes |
| err.EMAIL_TAKEN | SCR-002 (API-001 409) | This email already has an account. Log in instead? |
| toast.booking.created | SCR-004 | Booking request sent. The tutor will confirm within 24 hours. |
<Every API error code in SRS §4 gets one `err.<CODE>` row. Add confirm dialogs and form validation messages.>

## 5. Email / SMS templates
| Trigger (FR) | Channel | Subject | Body (with {variables}) |
<One row per notification FR. Write "None: no notifications" if there are none.>

## 6. FAQ
<6–10 real questions from the support topics in doc 01 §9, each with a 1–3 line answer. Used on the FAQ/help screen.>

## 7. Legal pages (draft)
> Draft prepared by an AI agent. Not legal advice. Review with a lawyer before publishing.
<Only for legal SCRs that exist (Terms, Privacy, Refund). For each: headings and the key clauses written out, filled with this project's facts (data collected, retention, refund window, contact, jurisdiction).>
```

Checklist: every SCR in doc 04 appears in §3 (the trace check verifies this); every public route has a full §2 row; every API error code has an `err.` row; no lorem, no "TBD", no placeholder brand.
