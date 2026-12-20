// Regenerates the per-file export lists of ../references/components-api.md from library/src (npm run docs).
// The hand-written header (everything before the first "## ") is kept.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const doc = join(root, '../references/components-api.md');
const old = readFileSync(doc, 'utf8');
const head = old.slice(0, old.indexOf('\n## ') + 1);
const listed = [...old.matchAll(/^## ((?:ui|blocks|templates)\/[\w.]+)$/gm)].map((m) => m[1]);
const all = ['ui', 'blocks'].flatMap((d) => readdirSync(join(root, 'src', d)).filter((f) => f.endsWith('.jsx')).map((f) => `${d}/${f}`));
const order = [...listed.filter((f) => existsSync(join(root, 'src', f))), ...all.filter((f) => !listed.includes(f))];

// The text inside balanced (...) starting at text[i] === '('.
function group(text, i) {
  let depth = 0, q = null;
  for (let j = i; j < text.length; j++) {
    const ch = text[j];
    if (q) { if (ch === '\\') j++; else if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') q = ch;
    else if (ch === '(') depth++;
    else if (ch === ')' && --depth === 0) return text.slice(i, j + 1);
  }
  return '(…)';
}
const one = (s) => s.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')');

function exportsOf(text) {
  const out = [];
  for (const m of text.matchAll(/^export (default )?(function|const) (\w+)\s*(=\s*)?/gm)) {
    const [, def, kind, name] = m; const at = m.index + m[0].length;
    if (kind === 'function') { out.push(`${def ? 'default ' : ''}function ${name}${one(group(text, text.indexOf('(', at)))}`); continue; }
    const rest = text.slice(at);
    const arrow = rest.match(/^(async\s*)?(\(|\w+\s*=>)/);
    if (arrow && arrow[2] === '(') { const g = group(rest, rest.indexOf('(')); if (rest.slice(rest.indexOf('(') + g.length).trimStart().startsWith('=>')) { out.push(`const ${name} = ${one(g)} =>`); continue; } }
    if (arrow) { out.push(`const ${name} = ${arrow[2].replace(/\s+/g, ' ')}`); continue; }
    out.push(`const ${name}`);
  }
  for (const m of text.matchAll(/^export \{([^}]+)\}/gm)) out.push(`export { ${one(m[1]).trim()} }`);
  return out;
}

const body = order.map((f) => `## ${f}\n\`\`\`\n${exportsOf(readFileSync(join(root, 'src', f), 'utf8')).join('\n')}\n\`\`\`\n`).join('\n');
writeFileSync(doc, `${head}${body}`);
console.log(`components-api.md: ${order.length} files`);
