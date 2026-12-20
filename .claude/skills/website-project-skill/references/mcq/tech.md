# MCQ bank: Tech (TECH-)

The frontend is fixed: React 19 + Vite + Tailwind v4 from the `ui-design-system` skill. Don't ask about it. Ask only if the user explicitly wants something else, in which case log the deviation as a decision.

| ID | Question (Banglish) | Typical options | ⭐ guidance | Closes |
|---|---|---|---|---|
| TECH-01 | Backend kon stack-e? | A) Node.js (Express/Fastify) + TypeScript · B) PHP Laravel (API only) · C) Supabase (BaaS, kom code) · D) Other | A if JS team / one language. B if the user already knows PHP/XAMPP. C if tiny budget + simple CRUD | C7 |
| TECH-02 | Database? | A) PostgreSQL · B) MySQL/MariaDB · C) Supabase Postgres (TECH-01=C) | follows TECH-01 | C7 |
| TECH-03 | Hosting (web + API)? | A) Vercel/Netlify (web) + Render/Railway (API) · B) Ekta VPS (DigitalOcean etc.) · C) Shared cPanel hosting · D) Other | A for free tier + auto-deploy on push to `main`. C only if Laravel and very low budget | C7 |
| TECH-04 | Code kothay thakbe? (Shob test local-e cholbe; shudhu `main` branch push hobe) | A) GitHub · B) GitLab · C) Ekhon shudhu local, pore GitHub | A | C7 |
| TECH-05 | Email service? | A) Resend/Brevo free tier · B) SMTP (Gmail/host) · C) Email lagbe na | A | C8 |
| TECH-06 | SMS/OTP provider (USER-04 = phone)? | A) Local BD SMS gateway (likhun kon-ta) · B) Twilio · C) Pore thik korbo, ekhon email | depends on budget | C8 |
| TECH-07 | File/image upload lagbe? | A) Haa, cloud storage (Cloudinary/S3) · B) Server disk-e · C) Lagbe na | A | C6, C8 |
| TECH-08 | Year-1 expected load? | A) < 1k user · B) 1k–10k · C) 10k+ | drives NFR numbers | C9 |
| TECH-09 | Domain ready ache? | A) Haa (likhun) · B) Kinbo, suggest korun · C) Ekhon subdomain-e chalabo | | C10 |

## Rules
- TECH-03 = C (cPanel) means `npm run deploy` over SSH: the host must offer SSH access (FTP-only hosting can't run migrations or composer; then recommend A or B). Note it in the decision log and use the cPanel row of `product/local-ci.md`.
- Each answer becomes a D- decision, and the SRS architecture section cites it.
