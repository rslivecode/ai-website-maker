// Checks the dependency map in ../references/setup.md (section E) against the real imports. Part of npm run lint.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const rows = readFileSync(join(root, '../references/setup.md'), 'utf8').split(/\r?\n/).filter((l) => l.startsWith('| `'));
let bad = 0;
for (const dir of ['ui', 'blocks']) {
  for (const file of readdirSync(join(root, 'src', dir)).filter((f) => f.endsWith('.jsx'))) {
    const row = rows.find((l) => l.split('|')[1].includes(`\`${dir}/${file}\``));
    const listed = row ? row.split('|').slice(2).join('|') : '';
    const names = [...readFileSync(join(root, 'src', dir, file), 'utf8').matchAll(/from '\.{1,2}\/([\w./]+)'/g)]
      .map((m) => m[1].replace(/^(\.\.\/)+/, '').replace(/\.jsx?$/, '')).filter((n) => n !== 'lib/cn');
    // The map writes a file of the same folder without its folder (\`base\`), any other with it (\`ui/base\`).
    const missing = names.filter((n) => !listed.includes(`\`${n}\``) && !listed.includes(`\`${n}.js\``));
    if (!row || missing.length) { console.error(`setup.md section E: ${dir}/${file} ${row ? `misses ${missing.join(', ')}` : 'has no row'}`); bad++; }
  }
}
if (bad) process.exit(1);
console.log('Dependency map matches the imports');
