# Standard folder structure

This is the default monorepo. Adapt the `api/` internals to the chosen backend (D- decision), and keep the top level the same. Supabase replaces `api/` with `supabase/` (migrations, policies, functions). A content site with no backend has no `api/`.

```
<project>/
├─ AGENTS.md  CLAUDE.md         # rules every AI agent session loads (CLAUDE.md just imports AGENTS.md)
├─ project-docs/                 # docs 01–07, STATUS.md, prompts/P*.md, changes/, self-check.md, launch-report.md
├─ web/                          # React 19 + Vite + Tailwind v4 (ui-design-system)
│  ├─ src/
│  │  ├─ ui/  blocks/  lib/      # copied from ui-design-system/library (only what is used)
│  │  ├─ index.css               # design tokens (brand ramp changed here only)
│  │  ├─ app/                    # router, providers (Theme, Toast, Auth), layouts
│  │  ├─ pages/                  # one folder per panel (PNL): public/, <role>/, admin/
│  │  ├─ features/               # feature logic: <feature>/{components,hooks}
│  │  ├─ api/                    # client.js (fetch wrapper, error mapping) + one file per resource
│  │  └─ config.js               # reads import.meta.env.VITE_* only
│  ├─ tests/                     # Vitest unit tests (*.test.jsx)
│  └─ package.json
├─ api/                          # backend (Node example; Laravel uses its standard layout)
│  ├─ src/
│  │  ├─ routes/  controllers/  services/  repositories/
│  │  ├─ middleware/             # auth, role guard, rate limit, error handler
│  │  ├─ validation/             # request schemas
│  │  ├─ jobs/                   # scheduled/background jobs
│  │  └─ config/                 # env parsing (fails fast on missing vars)
│  ├─ db/  migrations/  seeds/
│  ├─ tests/  unit/  integration/
│  └─ package.json
├─ e2e/                          # Playwright specs named after FLOW-/TC- IDs
├─ scripts/                      # ci.mjs (local CI), smoke.mjs, deploy script if the host needs one
├─ .githooks/pre-push           # runs npm run ci; blocks the push on failure
├─ .env.example                  # every variable, no real values
├─ docker-compose.yml            # local DB (optional)
└─ README.md                     # setup, scripts, env vars, deploy, links to project-docs
```

## Rules
- Each folder has one responsibility. Business rules never live in `controllers/` or React components.
- Name tests after IDs: `e2e/flow-001-book-tutor.spec.js` containing `test('TC-012 …')`.
- No `.github/workflows/`: all checks run locally (`product/local-ci.md`).
- No file over ~300 lines. Split by feature, not by type.
- `.env` is never committed. `.env.example` stays complete.
