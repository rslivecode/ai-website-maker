# Module: Personal data (off by default)

**Trigger:** BIZ-07 = yes (NID, phone, address, documents, location), phone OTP login, or any data about minors. Load only after the trigger is confirmed.

## Extra MCQ
| ID | Question (Banglish) | Typical options |
|---|---|---|
| PD-01 | Exactly kon personal data nite hobe? (multi-select) | A) Phone · B) Address/area · C) NID/certificate document · D) Child-er info (name, class) |
| PD-02 | Ei data kotodin rakhben? | A) Account active thaka porjonto, delete korle 30 din-e muche jabe · B) Fixed X mash · C) Legal requirement onujayi (likhun) |
| PD-03 | User nijer data delete/export korte parbe? | A) Haa, self-service · B) Request korle admin korbe · C) Na |
| PD-04 | Ke ke sensitive document dekhte parbe? | A) Shudhu admin · B) Admin + owner user · C) Other |
| PD-05 | Kon desh-er user? (law) | A) Shudhu Bangladesh · B) EU users-o (GDPR) · C) Other |

## Expand these sections
- **PRD NFRs (privacy):** data minimisation (collect only PD-01), retention (PD-02), deletion/export (PD-03), consent captured at signup with timestamp and policy version.
- **SRS §6 Security:** encryption in transit (TLS) and at rest for documents (private bucket, signed URLs with expiry ≤ 10 min), field-level access by role (PD-04), PII masked in logs, admin access to documents written to the audit log.
- **Business case §6 Legal:** Privacy Policy content outline (what, why, how long, who can see it, rights, contact), the applicable law (PD-05), and a breach response note (who, within how many hours).
- **Minors:** collect parent consent. Never show child data publicly. Keep child fields to the minimum needed.
- **Tests:** access control tests (other user → 403, signed URL expiry), deletion job test, no PII in logs (grep test on log output).
