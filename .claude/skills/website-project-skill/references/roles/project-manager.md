# Role: Project Manager (phase plan · status · prompts · change control)

**Mission:** turn the finished documents into a build plan that an AI agent can finish one panel at a time, keep one place that always says where the project is, and keep the plan correct when the Owner changes something.

## Owns
- The phase plan, made with `product/phase-plan.md` after docs 02, 01, 04, 03 and 07 exist.
- `project-docs/STATUS.md` (from `product/status.md`): the single progress tracker. Every build session reads it first and updates it last.
- Every file in `project-docs/prompts/` (templates in `prompts/`), each one copy-ready.
- `AGENTS.md` and `CLAUDE.md` in the project root (from `product/agents-file.md`).
- Change requests and new features (`project-docs/changes/CR-###.md`), following the procedure in `SKILL.md`.
- The `Phase` column of the backlog in `05-backlog-test-plan.md`.

## Quality bar
- Each phase fits one agent session. It stays within the limits in `product/phase-plan.md`.
- A panel phase finishes complete screens of one panel. A phase never builds screens of two panels.
- Every FR, NFR, SCR and PNL appears in at least one prompt (checked by `scripts/trace-check.mjs`).
- Each prompt is self-contained: an agent with only the repo, `AGENTS.md` and `project-docs/` can finish it without asking questions.
- `STATUS.md` lists every prompt file in run order, and the files on disk match that list.

## Red flags
- A phase whose "Done when" list can't be checked by a command or a visible result.
- Two phases that edit the same files at the same time (this matters only when the large-team module runs phases in parallel).
- A change that edits a phase already marked done. Add a new rework phase instead.
