import { execFileSync } from 'node:child_process';
import { globSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(await readFile(new URL('../angular.json', import.meta.url), 'utf8'));
let count = 0;
for (const name of Object.keys(config.projects)) {
  if (globSync(`projects/${name}/src/**/*.spec.ts`, { cwd: root }).length === 0) continue;
  count++;
  try {
    execFileSync(
      'pnpm',
      ['exec', 'node', 'tools/ng.mjs', 'test', name, '--watch=false', ...process.argv.slice(2)],
      {
        cwd: root,
        stdio: 'inherit',
      },
    );
  } catch (error) {
    process.exit(error.status ?? 1);
  }
}
if (!count) throw new Error('Aucun scénario technique Angular trouvé.');
