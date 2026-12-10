# MCQ bank: Business (BIZ-)

| ID | Question (Banglish) | Typical options | Closes |
|---|---|---|---|
| BIZ-01 | Taka kivabe ashbe? | A) Commission per order/booking · B) Monthly subscription · C) Listing/featured fee · D) Ekhon free, pore monetize | C3 |
| BIZ-02 | Payment ki website-er moddhe hobe? | A) Haa, online (card/bKash etc.) · B) Na, offline/cash, website shudhu record rakhbe · C) Pore add korbo | C3, C11 |
| BIZ-03 | Price koto (per unit/plan)? | 3 numeric ranges based on the idea · D) Other | C3 |
| BIZ-04 | Prothom user kothay theke ashbe? | A) Facebook page/group · B) Google search (SEO) · C) Referral/offline · D) Paid ads | C10 |
| BIZ-05 | Customer support channel? | A) WhatsApp · B) Email · C) In-app contact form · D) Phone/telecaller | C10 |
| BIZ-06 | Legal entity/law context? | A) Bangladesh, trade license ache · B) Bangladesh, ekhono nai · C) Onno desh (likhun) | C11 |
| BIZ-07 | User-er personal data (NID, phone, address, child info) store korben? | A) Haa · B) Shudhu name + email · C) Na | C11 |
| BIZ-08 | Team koto boro (development + operations)? | A) Shudhu ami + AI agent · B) 2-5 jon · C) 6+ jon | C11 |

## Module triggers
- BIZ-02 = A, or BIZ-01 ∈ {A, B, C} with online collection → load `modules/payment.md`.
- BIZ-07 = A, or USER-04 includes phone, or any minors involved → load `modules/personal-data.md`.
- BIZ-08 = C → load `modules/large-team.md`.
- BIZ-05 = D → the Business Ops role writes a telecaller script in the GTM.
