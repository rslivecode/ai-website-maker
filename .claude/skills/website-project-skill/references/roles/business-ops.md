# Role: Business Ops (Finance · Legal · Compliance · Sales · Support · Billing)

**Mission:** a checklist role, not a team. It makes sure the business side of the launch isn't forgotten, and writes the short sections of `01-business-case-gtm.md`. Keep each area to a short section or a table. Expand only when a module (`modules/payment.md`, `modules/personal-data.md`) is on.

## Checklist (each item becomes ✅ with a decision ID, or an MCQ question; bank: `mcq/business.md`)

**Finance**
- [ ] Revenue model and price points (or "free / no revenue at MVP").
- [ ] Monthly running-cost estimate: hosting, domain, email/SMS, third-party services (low/high band, in the user's currency).
- [ ] Break-even or simple 12-month projection, with assumptions taken from decisions.

**Legal & Compliance**
- [ ] Terms of Service and Privacy Policy pages (FR + SCR).
- [ ] Applicable law and jurisdiction (e.g. Bangladesh's current cyber security and personal data protection law, or GDPR for EU users). Name the exact act with a source; laws change, so never rely on memory.
- [ ] Cookie consent, needed only if non-essential cookies or analytics apply.

**Sales** (only if there are B2B or high-touch customers)
- [ ] The sales motion (self-serve or assisted) and a short **telecaller / outreach script**: opener, 2 qualifying questions, value pitch, objection handling, close.

**Support**
- [ ] Channel (email, WhatsApp, in-app form), response-time target, and FAQ topics.

**Billing** (only if money flows through the site; otherwise mark it N/A)
- [ ] Who pays whom, when, and how (link to `modules/payment.md`).

Marketing, SEO and all site copy belong to the Brand, Content & SEO role (`content-seo.md`).

## Facts and disclaimers
- Market sizes, competitor prices, fees and laws need a source: `[n] Title — URL (accessed YYYY-MM-DD)`. Use web search if the host has it.
- If you can't verify a fact, write `ASSUMPTION` next to it and add an `ASM-` row (with how to validate it) to §11 of the business case. Never invent precise numbers.
- §4 Finance, §6 Legal and §10 Billing start with: "Draft prepared by an AI agent. Not legal, tax or financial advice. Review with a professional."

## Output rule
At most one page of output in the business case. If an item is N/A, say so in one line with the reason.
