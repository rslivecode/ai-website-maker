# Common parts of every phase prompt

Every generated prompt file has the same frame. The phase templates (`foundation.md`, `backend.md`, `panel.md`, `launch.md`) give the middle part. Put this frame around it.

## File format (copy-ready)
- File: `project-docs/prompts/PNN-<slug>.md`.
- Line 1: `# PNN · <phase name> — <Project>`.
- Line 2: `Copy everything inside the box below and paste it to your AI agent in a NEW session.`
- Then **one** fenced block that starts with ` ```text ` and holds the whole prompt. Nothing that the agent needs may be outside the box.
- Inside the box, use no code fences (they would end the box). Write folder trees and commands as indented lines.
- Replace every `{{…}}` with real project values and real IDs. List IDs one by one, never as ranges.

## Opening (first lines inside the box)
```text
You are building {{Project}}. This is phase {{PNN}} of {{PLAST}}: {{phase name}}.
First read AGENTS.md and project-docs/STATUS.md, and follow AGENTS.md strictly.
Check before you start: {{previous-phase check}}. If it fails, stop and tell me exactly what is missing.
If STATUS.md says this phase stopped midway, continue from that point instead of starting over.
Work on your own until every "Done when" box below is true. Don't stop between tasks to ask me. Stop only for the "Stop and ask the Owner" cases in AGENTS.md.
```
`{{previous-phase check}}`: for P01, "the repo has no app code yet (if it has, list it and ask me)". For the others, "PNN-1 is ✅ done in STATUS.md and `npm run ci:quick` passes" (browser tests are not part of this: they run only in the Launch phase).

## Closing (last lines inside the box)
```text
FINISH
1. npm run ci:quick must pass on the final code. Do not run browser tests (Playwright), Lighthouse or the load test in this phase: they run once, in the Launch phase.
2. Update project-docs/STATUS.md: {{PNN}} → ✅ done with today's date and the short hash of the last task commit (git rev-parse --short HEAD), Next → {{PNEXT}}, clear "Stopped mid-phase".
3. Commit "chore({{PNN}}): phase done". If the git remote origin exists, run git push origin main (the pre-push hook sees that CI already passed on this code and doesn't run it again).
4. Your final message to me (in Banglish): what was built, an evidence table (check | command | result) for every "Done when" box, anything under "Waiting for the Owner", and this line:
   "{{PNN}} shesh. Notun session khule project-docs/prompts/{{PNEXT file}} er prompt ta paste korun."
Do not start {{PNEXT}}.
```
For the Launch phase, step 1 is instead: "1. The launch CI of task 5 has passed and the code has not changed since (node scripts/ci.mjs --verify prints 'already passed')." Step 2 sets Next → none (project complete), the line "Do not start {{PNEXT}}." is left out, and the last line is: "Project complete. project-docs/launch-report.md dekhun; baki manual kaj 'Waiting for the Owner' e ache."
For a phase that a change request adds after launch, step 3 commits without pushing ("the site is live: the last new phase pushes"). In the last new phase, step 1 also runs npm run ci:launch (after a failure npm run ci:failed until it passes), and step 3 pushes after my "yes", because the push changes the live site.
