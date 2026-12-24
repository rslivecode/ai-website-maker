# Traceability rules (read before writing any document)

## ID types and where each is defined (its "home")

| Prefix | Meaning | Home file | Must link to (in its row) |
|---|---|---|---|
| `D-###` | Decision from an MCQ answer | `02-prd.md` (Appendix A) | MCQ question ref (e.g. `Q2.1 [TECH-01]`) |
| `KPI-###` | Success metric | `01-business-case-gtm.md` | `D-` |
| `RISK-###` | Business/tech risk | `01-business-case-gtm.md` | `D-`/`BR-` |
| `ASM-###` | Unverified assumption | `01-business-case-gtm.md` (§11) | where it is used |
| `BR-###` | Business requirement (outcome) | `02-prd.md` | `D-` (source), `KPI-` |
| `FR-###` | Functional requirement | `02-prd.md` | `BR-` (source) |
| `NFR-###` | Non-functional requirement | `02-prd.md` | `BR-` or `D-` (source) |
| `AC-###` | Acceptance criterion | `02-prd.md` | `FR-`/`NFR-` |
| `FLOW-###` | User flow | `04-ux-ui-spec.md` | `FR-`, `SCR-` |
| `PNL-##` | Panel (one layout + audience) | `04-ux-ui-spec.md` | — |
| `SCR-###` | Screen | `04-ux-ui-spec.md` | `PNL-`, `FR-` |
| `ENT-###` | Data entity | `03-srs-tech-design.md` | `FR-` |
| `API-###` | API endpoint | `03-srs-tech-design.md` | `FR-`, `ENT-` |
| `EP-##` | Epic | `05-backlog-test-plan.md` | `BR-` |
| `US-###` | User story | `05-backlog-test-plan.md` | `EP-`, `FR-`/`NFR-`, `AC-` |
| `TC-###` | Test case | `05-backlog-test-plan.md` | `AC-`/`NFR-`, `US-` |

## Format rules (the trace checker depends on them)
1. An ID is **defined** by being the **first cell of a row in its home file, in a table whose first header cell is `ID`**. Define each ID exactly once: several `ID` tables in one file are fine (FRs grouped by area), but an ID in two of them is a `[DUP]`. A table with any other first header (indexes per `ENT`, notes per `SCR`) may start rows with an ID to add detail; those rows count as references.
2. Links go in the same row, written as plain IDs, comma-separated (e.g. `BR-001, BR-003`). Ranges like `FR-001..005` are **not allowed** (the checker reports `[RANGE]`, also for `FR-001-005`, `FR-001 to FR-005` and `FR-001–FR-005`).
3. Mentioning an ID anywhere else (other docs, prompts, matrix) is a reference. Every reference must point to a defined ID.
4. Number IDs sequentially, with no gaps or reuse. If something is cut, mark the row `Status: Dropped (D-0xx)` instead of deleting it. The trace check keeps a dropped ID valid for references and skips it in the coverage rules.

## Required chain (checked by `scripts/trace-check.mjs`)
- Every `KPI` is referenced by at least one `BR` row, and every `BR` row links at least one `KPI`.
- Every `BR` is referenced by at least one `FR` or `NFR` row. Every `FR` row names its `BR` source, and every `NFR` row its `BR` or `D` source.
- Every `FR` is referenced by at least one `AC` row and at least one `US` row.
- Every `NFR` is referenced by at least one `TC` row.
- Every `AC` and every `US` is referenced by at least one `TC` row.
- Every `SCR` and `API` row references at least one `FR`. Every `ENT` is referenced by at least one `API` row.
- Every `FLOW` row references at least one `FR` and at least one `SCR`.
- Every row links what the "Must link to" column above names: `KPI` → `D`; `RISK` → `D` or `BR`; `AC` → `FR` or `NFR`; `ENT` → `FR`; `API` → `ENT`; `EP` → `BR`; `US` → `EP`, `FR` or `NFR`, and `AC`; `TC` → at least one `AC`, `NFR` or `US`.
- Every `SCR` row references exactly one `PNL`, and every `PNL` is referenced by at least one `SCR` row.
- Every `SCR` appears in `07-content-seo.md` (its copy).
- Every `FR`, `NFR`, `PNL`, `SCR`, `FLOW`, `ENT`, `API` and `TC` appears in at least one `prompts/P*.md`.
- Every prompt file listed in `STATUS.md` exists, and every prompt file is listed there.
- IDs of each type run from 1 without a gap (a dropped ID keeps its row).
- Every phase in a `US` row (`P02`) has a prompt file.
- Every prompt file has exactly one box: it opens with ` ```text `, closes once, and nothing follows it.
- No duplicate definitions and no dangling references.
- The folder holds docs 01–05, otherwise the checker stops with exit 2 (wrong folder).

## Writing quality (applies to every doc)
- Every document starts with this header: `Project · Version 1.0 · Date · Owner · Status: Draft for Owner review`.
- Write it specifically for this project: real names, numbers, flows, currencies. Don't use generic textbook sentences.
- Use measurable language: "p95 < 500 ms with 50 concurrent users on the local production build", never "fast".
- Facts about the market, competitors, prices or law cite a source or are marked `ASSUMPTION` with an `ASM-` row.
- Use tables for anything with IDs, and short prose only for context and rationale.
- Leave out a section that doesn't apply and give a one-line reason. Never pad.
