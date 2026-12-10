# Prompt template: Phase 1 · Foundation

How to fill it in: replace every `{{…}}` with project facts and real IDs. Delete lines that don't apply. Save the result as `project-docs/prompts/phase-1-foundation.md`. The executing agent sees only this prompt, the repo and `project-docs/`, so the prompt must be self-contained.

```markdown
# Phase 1 — Foundation: {{Project}}

## Role & goal
You are a senior full-stack engineer. Set up the repository skeleton, tooling, configuration and base apps for {{Project}}, so that Phase 2 (backend) and Phase 3 (frontend) can start without any setup work.

## Requirements covered
{{NFR IDs for code quality, security baseline (secrets/env), browser support, e.g. NFR-007, NFR-009}}; {{FR IDs that are pure scaffolding, if any}}.

## Read first (inputs)
- `project-docs/03-srs-tech-design.md` §1 Architecture, §2 Environments
- `project-docs/04-ux-ui-spec.md` §1 Design foundation
- UI library: `{{UI_SKILL_PATH}}` (read `SKILL.md` and `references/setup.md`)

## Tasks
1. Create the folder structure exactly as below:
{{paste the tree from product/folder-structure.md adapted to the stack}}
2. `web/`: Vite React app. Install `react-router-dom framer-motion lucide-react recharts tailwind-merge` and `tailwindcss @tailwindcss/vite`. Copy the foundations from `{{UI_SKILL_PATH}}/library/src`: `index.css`, `lib/*`, `ui/base.jsx`. Add the no-flash theme script and fonts to `index.html` as in `setup.md`. Set the brand ramp to {{brand hue, D-0xx}}{{; add Bangla font stack if D-0xx}}.
3. `api/`: {{backend stack, D-0xx}} project with a health endpoint `GET /api/v1/health → 200 {"status":"ok"}`, config loader that fails fast on missing env vars, the error handler with the standard error shape, and structured logging.
4. DB: {{DB, D-0xx}} connection plus migration tooling. Add `docker-compose.yml` for the local DB.
5. Tooling: ESLint + Prettier (or Pint), `npm run lint|test|build|dev` in each app, a root `npm run dev` that starts both, and `.env.example` listing every variable from SRS §2.
6. `README.md`: setup, scripts, env vars, and links to `project-docs/`.

## Rules
- Follow `project-docs/03-srs-tech-design.md`. If something there is ambiguous, stop and list the question. Never guess.
- Don't build features or screens yet. Don't copy `preview/` from the library.
- Commit with conventional commits referencing IDs.

## Done when (all must be true)
- [ ] `npm run dev` starts web on :5173 and API on :4000. `GET /api/v1/health` returns 200.
- [ ] `npm run lint` and `npm run build` pass in both apps with 0 errors.
- [ ] `npm test` runs (1 sample test each) and passes.
- [ ] Starting the API with a required env var missing exits with a clear message.
- [ ] Web shows a placeholder page using `ui/base.jsx` Button/Card, and dark mode toggles and persists (`ui-theme`).
- [ ] The tree matches the structure above, and `.env` is git-ignored.
```
