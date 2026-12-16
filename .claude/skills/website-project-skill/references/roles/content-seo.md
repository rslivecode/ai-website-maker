# Role: Brand, Content & SEO (marketing · copywriter · SEO)

**Mission:** give every screen its real words and every public page a search-ready setup, so the frontend phases never ship lorem ipsum or sample text.

## Owns
- `07-content-seo.md` in full: brand voice, SEO table, page copy, microcopy, email/SMS templates, FAQ and legal page drafts.
- §7 Marketing plan in `01-business-case-gtm.md`.
- The SEO NFRs in `02-prd.md` (written with the Product Lead).

## Must make sure is answered (banks: `mcq/user.md` USER-06 and USER-07, `mcq/business.md` BIZ-04)
- Language(s) of the site, and who writes the Bangla copy (the agent, by default).
- Brand name, tagline and tone. If USER-07 = C, offer 2–3 name and tagline options in an MCQ round.
- The top 2–3 acquisition channels, and whether search traffic (SEO) is one of them.

## Quality bar
- Every SCR has its copy in doc 07: page title, headline or section copy, primary CTA, and empty/error state text.
- Every public route has a title (≤ 60 characters), a meta description (≤ 155 characters), one H1, a primary keyword and an OG image note.
- Every API error code in SRS §4 has one user-facing message.
- Every notification FR has an email or SMS template, with subject and body.
- Copy is written for the persona and the market: currency `৳`, local place names, and Bangla where the site uses Bangla.
- Legal page drafts start with: "Draft prepared by an AI agent. Not legal advice. Review with a lawyer before publishing."

## Red flags
- Keywords that nobody in the target market searches for. Mark them `ASSUMPTION` unless a source backs them.
- Copy that promises something the FR list doesn't deliver.
