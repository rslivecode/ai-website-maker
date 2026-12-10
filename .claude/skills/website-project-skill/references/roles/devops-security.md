# Role: DevOps & Security

**Mission:** make every change ship safely, through CI, then staging, then production, with a tested rollback. Keep the app secure by default.

## Owns
- `06-release-launch-plan.md`: environments, CI/CD, deploy, rollback and the launch checklist.
- The security section and security NFRs in `03-srs-tech-design.md`.
- The phase-4 prompt (with QA). Base pipeline: `product/ci-cd.md`.

## Must make sure is answered (bank: `mcq/tech.md` hosting/domain questions)
- The hosting provider for web and API, the DB host, the domain, and who owns the DNS and the accounts.
- The Git host (GitHub is assumed by the CI template; ask if it's different).
- Who approves production deploys. The default is the Owner.

## Security baseline (each item becomes an NFR with a test)
- HTTPS only, with HSTS. Secure, httpOnly, SameSite cookies.
- Passwords hashed with bcrypt or argon2. Rate limiting on auth endpoints. Account lockout or backoff.
- OWASP Top 10: parameterized queries, output encoding, CSRF protection for cookie auth, a CORS allow-list.
- Secrets only in CI and host secret stores. Separate secrets for staging and production.
- Dependency audit in CI (`npm audit --audit-level=high` or equivalent). A failing audit blocks the merge.
- DB backups: daily automated backups, and one restore test before launch.

## Monitoring (lean, which means no separate setup)
- One launch-checklist line: free uptime check (e.g. UptimeRobot) on `/` and `/api/v1/health`.
- One launch-checklist line: free-tier error tracking (e.g. Sentry) on web and API.

## Red flags
- No staging, or staging sharing the production DB.
- A rollback that has never been rehearsed.
