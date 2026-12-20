# MCQ bank: Users & UX (USER-)

| ID | Question (Banglish) | Typical options | Closes |
|---|---|---|---|
| USER-01 | Main user (persona) ke ke? Kon-ta primary? | A) Only customer · B) Customer + provider (primary: customer) · C) Customer + provider (primary: provider) · D) Other | C1, C5 |
| USER-02 | Kon kon role thakbe? | A) Visitor + User · B) Visitor + User + Admin · C) Visitor + 2 type user + Admin · D) Other | C5 |
| USER-03 | Provider/seller ke verify kora hobe? | A) Admin manual approve · B) Auto, no verify · C) Third-party service · D) Other | C5, C11 |
| USER-04 | User sign-up/login kivabe? | A) Email + password · B) Phone + OTP · C) Google login · D) Combination (likhun) | C7, C8 |
| USER-05 | Main device kon-ta? | A) Mobile-first (beshi user phone-e) · B) Desktop-first · C) Duita soman | C9 |
| USER-06 | Website-er language? | A) English only · B) Bangla only · C) Bangla + English toggle | C9, C12 |
| USER-07 | Brand ready ache? | A) Name + logo + color ache · B) Shudhu name · C) Kichui nai, suggest korun | C2, C12 |
| USER-08 | Admin ki ki dekhbe/korbe? | A) Approve/ban user · B) Order/booking list + status · C) Report/analytics · D) Sob gulo (multi-select allowed) | C4, C5 |
| USER-09 | Website-er lekhar tone kemon hobe? | A) Friendly, sohoj ("apni", choto bakyo) · B) Professional, formal · C) Moja/casual (young audience) · D) Other | C12 |

## Rules
- If USER-06 includes Bangla, record in the decision log that the ui-design-system library has no Bangla font. Add an NFR for a Bangla font stack (e.g. "Hind Siliguri" added to `--font-sans`).
- If USER-04 includes phone OTP, ask the TECH SMS-provider question and add the `modules/personal-data.md` trigger check.
- If USER-07 = B or C, propose 2–3 options in the next round: brand name (C only), tagline and brand hue (from the token ramp).
