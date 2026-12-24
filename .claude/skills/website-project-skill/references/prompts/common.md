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
`{{previous-phase check}}`: for P01, "the repo has no app code yet (if it has, list it and ask me)". For the others, "PNN-1 is ✅ done in STATUS.md and `npm run ci:quick` passes" (CI already passed at the end of PNN-1; running it again at the start only costs time).

## Closing (last lines inside the box)
```text
FINISH
1. Run npm run ci once (its browser tests are this phase's specs plus one @smoke flow per panel). It must pass. If it fails, read the whole failure list, fix every failure together (one cause often breaks many tests: look for leftover data, a shared setting or a seed change first), check each fix with its own command (npm run e2e -- <spec>), then run npm run ci:failed until it passes: it repeats the quick steps and only the failed browser tests, and when it passes, CI has passed. Never run the whole npm run ci again for a fix.
2. Update project-docs/STATUS.md: {{PNN}} → ✅ done with today's date and the short hash of the last task commit (git rev-parse --short HEAD), Next → {{PNEXT}}, clear "Stopped mid-phase".
3. Commit "chore({{PNN}}): phase done". If the git remote origin exists, run git push origin main (the pre-push hook sees that CI already passed on this code and doesn't run it again).
4. Your final message to me (in Banglish): what was built, an evidence table (check | command | result) for every "Done when" box, anything under "Waiting for the Owner", and this line:
   "{{PNN}} shesh. Notun session khule project-docs/prompts/{{PNEXT file}} er prompt ta paste korun."
Do not start {{PNEXT}}.
```
For the Launch phase, step 1 runs npm run ci:launch instead (all CI steps with every E2E test of every panel, Lighthouse and the load test; after a failure npm run ci:failed works the same way), step 2 sets Next → none (project complete), the line "Do not start {{PNEXT}}." is left out, and the last line is: "Project complete. project-docs/launch-report.md dekhun; baki manual kaj 'Waiting for the Owner' e ache."
