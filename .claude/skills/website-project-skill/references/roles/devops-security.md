# Role: DevOps & Security

**Mission:** make every change ship safely: the full test pipeline runs **locally** before every push, GitHub only receives pushes to `main`, and production updates from `main` with a tested rollback. Keep the app secure by default.

## Owns
- `06-release-launch-plan.md`: environments, local CI, deploy, rollback and the launch checklist.
- The security section of `03-srs-tech-design.md` (§6), which links the security NFRs; those NFRs are defined in `02-prd.md`.
- The local CI and deploy parts of the foundation and launch prompts (with QA). Base pipeline: `product/local-ci.md`.

## Must make sure is answered (bank: `mcq/tech.md` hosting/domain questions)
- The hosting provider for web and API, the DB host, the domain, and who owns the DNS and the accounts.
- The Git host (GitHub by default). Only the `main` branch is used. No GitHub Actions, no pull requests.
- Who approves the first production deploy and every paid service. The default is the Owner.

## Security baseline (each item becomes an NFR with a test)
- HTTPS only, with HSTS. Secure, httpOnly, SameSite cookies.
- Passwords hashed with bcrypt or argon2. Rate limiting on auth endpoints. Account lockout or backoff.
- OWASP Top 10: parameterized queries, output encoding, CSRF protection for cookie auth, a CORS allow-list.
- Secrets only in the local `.env` (git-ignored) and the host's environment settings. Separate values for local and production.
- Dependency audit in local CI (`npm audit --audit-level=high` or equivalent). A failing audit blocks the push.
- DB backups: daily automated backups, and one restore test before launch.

## Monitoring (lean, which means no separate setup)
- One launch-checklist line: free uptime check (e.g. UptimeRobot) on `/` and `/api/v1/health`.
- One launch-checklist line: free-tier error tracking (e.g. Sentry) on web and API.

## Red flags
- Tests or seeds that run against the production DB.
- A push to `main` that skipped the pre-push hook (`--no-verify`).
- A rollback that has never been rehearsed.
