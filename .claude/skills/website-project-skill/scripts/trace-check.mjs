#!/usr/bin/env node
// Traceability checker for website-project-skill.
// Usage: node trace-check.mjs <project-docs-dir>
// Rules: see references/doc-templates/traceability.md
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, basename } from 'node:path';

const dir = process.argv[2] || 'project-docs';
const ID_RE = /\b(D|KPI|RISK|ASM|BR|FR|NFR|AC|PNL|FLOW|SCR|ENT|API|EP|US|TC)-\d{2,4}\b/g;
const TYPES = 'D|KPI|RISK|ASM|BR|FR|NFR|AC|PNL|FLOW|SCR|ENT|API|EP|US|TC';
// FR-001..005, FR-001–005, FR-001-005, FR-001–FR-005, FR-001 - FR-005, FR-001 to FR-005: a range hides the IDs in
// between from every coverage rule. A bare end number counts only right after the dash ("NFR-001 – 500 ms" is a
// sentence, not a range).
const RANGE_RE = new RegExp(`\\b(?:${TYPES})-\\d{2,4}(?:(?:\\.{2,3}|…|–|—|-)\\d{2,4}|\\s*(?:\\.{2,3}|…|–|—|-|to)\\s*(?:${TYPES})-\\d{2,4})\\b`);
const HOME = { D: '02', KPI: '01', RISK: '01', ASM: '01', BR: '02', FR: '02', NFR: '02', AC: '02',
  PNL: '04', FLOW: '04', SCR: '04', ENT: '03', API: '03', EP: '05', US: '05', TC: '05' };

function walk(d) {
  return readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : [];
  });
}

let files;
try { files = walk(dir); } catch { console.error(`Cannot read ${dir}`); process.exit(2); }
files = files.filter((f) => basename(f) !== 'self-check.md');
const absent = ['01', '02', '03', '04', '05'].filter((n) => !files.some((f) => basename(f).startsWith(`${n}-`)));
if (absent.length) { console.error(`${dir} has no ${absent.map((n) => `${n}-*.md`).join(', ')}: wrong folder?`); process.exit(2); }

const defs = new Map();      // id -> {file, line, refs:Set}
const dupes = [];
const rangeErrors = [];
const refs = new Map();      // id -> [file:line]
const promptText = [];
const promptFiles = [];
let statusText = null;

for (const file of files) {
  const rel = relative(dir, file).replace(/\\/g, '/');
  const isPrompt = rel.startsWith('prompts/');
  const text = readFileSync(file, 'utf8');
  if (isPrompt) { promptText.push(text); promptFiles.push(rel); }
  if (rel === 'STATUS.md') statusText = text;
  // A definition table has `ID` as its first header cell, however many of them a file has (FRs grouped by area).
  // Other tables in the home file (indexes per ENT, notes per SCR) add detail: their rows are references.
  let inFence = false, prevRow = false, defTable = false;
  text.split(/\r?\n/).forEach((line, i) => {
    if (/^\s*```/.test(line)) { inFence = !inFence; prevRow = false; return; }
    const isRow = !inFence && /^\s*\|/.test(line);
    if (isRow && !prevRow) defTable = (line.split('|')[1] ?? '').replace(/[*`\s]/g, '').toUpperCase() === 'ID';
    prevRow = isRow;
    const loc = `${rel}:${i + 1}`;
    const range = line.match(RANGE_RE);
    if (range) rangeErrors.push(`[RANGE] ${loc} "${range[0]}": list every ID one by one`);
    const ids = [...line.matchAll(ID_RE)].map((m) => m[0]);
    if (!ids.length) return;
    if (!inFence && /^\s*\|/.test(line)) {
      const first = line.split('|')[1]?.replace(/[*`\s]/g, '') ?? '';
      const m = first.match(/^([A-Z]+)-\d{2,4}$/);
      if (m && HOME[m[1]] && basename(file).startsWith(HOME[m[1]]) && defTable) {
        const rowRefs = new Set(ids.filter((x) => x !== first));
        const prev = defs.get(first);
        if (prev) dupes.push(`${first} defined at ${prev.loc} and ${loc}`);
        else defs.set(first, { loc, file: rel, refs: rowRefs, row: line, dropped: /Status:\s*Dropped\b/i.test(line) });
        rowRefs.forEach((r) => refs.has(r) ? refs.get(r).push(loc) : refs.set(r, [loc]));
        return;
      }
    }
    ids.forEach((r) => refs.has(r) ? refs.get(r).push(loc) : refs.set(r, [loc]));
  });
}

const type = (id) => id.split('-')[0];
// Rows marked "Status: Dropped" stay defined (references to them are valid) but are skipped by the coverage rules.
const ofType = (t) => [...defs.keys()].filter((k) => type(k) === t && !defs.get(k).dropped);
// rows of type T that reference id
const referencedBy = (id, types) =>
  [...defs.entries()].some(([k, v]) => !v.dropped && types.includes(type(k)) && v.refs.has(id));
const rowHas = (id, types) => [...defs.get(id).refs].some((r) => types.includes(type(r)));

const errors = [];
const warns = [];
const rule = (name, list, msg) => list.forEach((id) => errors.push(`[${name}] ${id} ${msg}`));

dupes.forEach((d) => errors.push(`[DUP] ${d}`));
errors.push(...rangeErrors);
for (const t of Object.keys(HOME)) {
  const nums = new Set([...defs.keys()].filter((k) => type(k) === t).map((k) => Number(k.split('-')[1])));
  const gaps = Array.from({ length: Math.max(0, ...nums) }, (_, i) => i + 1).filter((n) => !nums.has(n));
  if (gaps.length) errors.push(`[GAP] ${t}: number ${gaps.slice(0, 10).join(', ')}${gaps.length > 10 ? '…' : ''} is missing (IDs run from 1 without gaps; a cut item keeps its row with "Status: Dropped")`);
}
for (const [id, locs] of refs) if (!defs.has(id)) errors.push(`[DANGLING] ${id} referenced at ${locs.slice(0, 3).join(', ')} but never defined (a definition row sits in its home file, in a table whose first header is \`ID\`)`);

rule('KPI→BR', ofType('KPI').filter((x) => !referencedBy(x, ['BR'])), 'is not linked by any BR');
rule('BR→KPI', ofType('BR').filter((x) => !rowHas(x, ['KPI'])), 'row links no KPI');
// Row links from the "Must link to" column of traceability.md
rule('KPI→D', ofType('KPI').filter((x) => !rowHas(x, ['D'])), 'row has no D- source');
rule('RISK→D/BR', ofType('RISK').filter((x) => !rowHas(x, ['D', 'BR'])), 'row has no D- or BR- source');
rule('AC→FR/NFR', ofType('AC').filter((x) => !rowHas(x, ['FR', 'NFR'])), 'row links no FR or NFR');
rule('ENT→FR', ofType('ENT').filter((x) => !rowHas(x, ['FR'])), 'row links no FR');
rule('API→ENT', ofType('API').filter((x) => !rowHas(x, ['ENT'])), 'row links no ENT');
rule('EP→BR', ofType('EP').filter((x) => !rowHas(x, ['BR'])), 'row links no BR');
rule('US→EP', ofType('US').filter((x) => !rowHas(x, ['EP'])), 'row links no EP');
rule('US→FR/NFR', ofType('US').filter((x) => !rowHas(x, ['FR', 'NFR'])), 'row links no FR or NFR');
rule('US→AC', ofType('US').filter((x) => !rowHas(x, ['AC'])), 'row links no AC');
rule('TC→AC/NFR/US', ofType('TC').filter((x) => !rowHas(x, ['AC', 'NFR', 'US'])), 'row verifies no AC, NFR or US');
rule('BR→FR', ofType('BR').filter((x) => !referencedBy(x, ['FR', 'NFR'])), 'has no FR/NFR');
rule('FR←BR', ofType('FR').filter((x) => !rowHas(x, ['BR'])), 'row has no BR- source');
rule('NFR←BR/D', ofType('NFR').filter((x) => !rowHas(x, ['BR', 'D'])), 'row has no BR- or D- source');
rule('FR→AC', ofType('FR').filter((x) => !referencedBy(x, ['AC'])), 'has no AC');
rule('FR→US', ofType('FR').filter((x) => !referencedBy(x, ['US'])), 'has no user story');
rule('NFR→TC', ofType('NFR').filter((x) => !referencedBy(x, ['TC'])), 'has no test case');
rule('AC→TC', ofType('AC').filter((x) => !referencedBy(x, ['TC'])), 'has no test case');
rule('US→TC', ofType('US').filter((x) => !referencedBy(x, ['TC'])), 'has no test case');
rule('SCR→FR', ofType('SCR').filter((x) => !rowHas(x, ['FR'])), 'row links no FR');
rule('SCR→PNL', ofType('SCR').filter((x) => [...defs.get(x).refs].filter((r) => type(r) === 'PNL').length !== 1), 'row must link exactly one PNL');
rule('FLOW→FR', ofType('FLOW').filter((x) => !rowHas(x, ['FR'])), 'row links no FR');
rule('FLOW→SCR', ofType('FLOW').filter((x) => !rowHas(x, ['SCR'])), 'row links no SCR');
rule('PNL←SCR', ofType('PNL').filter((x) => !referencedBy(x, ['SCR'])), 'has no screen');
if (files.some((f) => basename(f).startsWith('07'))) {
  rule('SCR→COPY', ofType('SCR').filter((x) => !(refs.get(x) || []).some((l) => l.startsWith('07'))), 'has no copy in 07-content-seo.md');
} else warns.push('No 07-content-seo.md found: screen copy not checked');
rule('API→FR', ofType('API').filter((x) => !rowHas(x, ['FR'])), 'row links no FR');
rule('ENT→API', ofType('ENT').filter((x) => !referencedBy(x, ['API'])), 'is used by no API');
rule('BR←D', ofType('BR').filter((x) => !rowHas(x, ['D'])), 'row has no D- source');
if (promptText.length) {
  const all = promptText.join('\n');
  rule('PROMPT', ['FR', 'NFR', 'PNL', 'SCR', 'FLOW', 'ENT', 'API', 'TC'].flatMap(ofType).filter((x) => !new RegExp(`\\b${x}\\b`).test(all)), 'is not covered by any phase prompt');
  promptFiles.filter((f) => !/^prompts\/P\d{2}-[\w-]+\.md$/.test(f)).forEach((f) => errors.push(`[PROMPT-NAME] ${f} must be named prompts/PNN-<slug>.md`));
  // One copy-ready box per prompt: ```text … ```, nothing after it. An inner fence would end the box early.
  promptFiles.filter((f) => {
    const t = readFileSync(join(dir, f), 'utf8').trimEnd();
    const fences = t.match(/^\s*```.*$/gm) || [];
    return fences.length !== 2 || fences[0].trim() !== '```text' || !t.endsWith('```');
  }).forEach((f) => errors.push(`[PROMPT-BOX] ${f} must hold exactly one \`\`\`text box, with no code fence inside it and nothing after it`));
  const phases = new Set(promptFiles.map((f) => basename(f).slice(0, 3)));
  ofType('US').forEach((x) => (defs.get(x).row.match(/\bP\d{2}\b/g) || []).filter((p) => !phases.has(p))
    .forEach((p) => errors.push(`[PHASE] ${x} names phase ${p}, but prompts/ has no ${p} file`)));
  promptFiles.filter((f) => /\{\{/.test(readFileSync(join(dir, f), 'utf8'))).forEach((f) => errors.push(`[PROMPT-FILL] ${f} still has {{…}} placeholders`));
} else warns.push('No prompts/ folder found: prompt coverage not checked');
if (statusText !== null) {
  const listed = new Set([...statusText.matchAll(/prompts\/P\d{2}-[\w-]+\.md/g)].map((m) => m[0]));
  [...listed].filter((f) => !existsSync(join(dir, f))).forEach((f) => errors.push(`[STATUS] ${f} is listed in STATUS.md but missing`));
  promptFiles.filter((f) => !listed.has(f)).forEach((f) => errors.push(`[STATUS] ${f} is not listed in STATUS.md`));
} else warns.push('No STATUS.md found: phase list not checked');
ofType('D').filter((x) => !refs.has(x)).forEach((x) => warns.push(`${x} is never referenced`));

// Summary + compact BR chain
const count = Object.keys(HOME).map((t) => `${t}:${ofType(t).length}`).join('  ');
const tcFor = (id) => [...defs.entries()].filter(([k, v]) => type(k) === 'TC' && v.refs.has(id)).map(([k]) => k);
const lines = [];
lines.push(`# Trace check — ${new Date().toISOString().slice(0, 10)}`);
const droppedN = [...defs.values()].filter((v) => v.dropped).length;
lines.push('', `Files: ${files.length}  ·  IDs → ${count}${droppedN ? `  ·  dropped: ${droppedN}` : ''}`, '');
lines.push(errors.length ? `## ❌ ${errors.length} error(s)` : '## ✅ All traceability rules pass');
errors.forEach((e) => lines.push(`- ${e}`));
if (warns.length) { lines.push('', '## Warnings'); warns.forEach((w) => lines.push(`- ${w}`)); }
lines.push('', '## Chain BR → FR/NFR → TC', '', '| BR | FR / NFR | TC |', '|---|---|---|');
for (const br of ofType('BR')) {
  const reqs = [...defs.entries()].filter(([k, v]) => ['FR', 'NFR'].includes(type(k)) && v.refs.has(br)).map(([k]) => k);
  const tcs = new Set();
  reqs.forEach((r) => {
    tcFor(r).forEach((t) => tcs.add(t));
    [...defs.entries()].filter(([k, v]) => ['AC', 'US'].includes(type(k)) && v.refs.has(r))
      .forEach(([k]) => tcFor(k).forEach((t) => tcs.add(t)));
  });
  lines.push(`| ${br} | ${reqs.join(', ') || '—'} | ${[...tcs].sort().join(', ') || '—'} |`);
}
console.log(lines.join('\n'));
process.exit(errors.length ? 1 : 0);
