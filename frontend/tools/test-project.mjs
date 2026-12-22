import { spawnSync } from 'node:child_process';
import { existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const watch = args.includes('--watch');
const selected = args.filter((arg) => arg !== '--watch');
const [name, filter] = selected;
const pure = ['dice-contracts', 'dice-application', 'dice-animation'];
const config = JSON.parse(readFileSync(new URL('../angular.json', import.meta.url), 'utf8'));
if (selected.length > 2 || (!pure.includes(name) && !Object.hasOwn(config.projects, name ?? ''))) {
  throw new Error('Projet requis : pnpm test:project dice-application [filtre de nom]');
}
if (!watch && globSync(`projects/${name}/src/**/*.spec.ts`, { cwd: root }).length === 0) {
  console.error('Aucun scénario dans ce projet : écrire le premier test avant de lancer un cycle.');
  process.exit(1);
}
let folder;
let report;
if (filter && !watch) {
  mkdirSync(join(root, 'work'), { recursive: true });
  folder = mkdtempSync(join(root, 'work/test-selection-'));
  report = join(folder, 'result.json');
}
const command = pure.includes(name)
  ? [
      'exec',
      'vitest',
      ...(watch ? ['watch'] : ['run']),
      '--project',
      name,
      ...(filter ? ['-t', filter] : []),
      ...(report ? ['--reporter=default', '--reporter=json', '--outputFile', report] : []),
    ]
  : [
      'exec',
      'node',
      'tools/ng.mjs',
      'test',
      name,
      `--watch=${watch}`,
      ...(filter ? ['--filter', filter] : []),
      ...(report ? ['--reporters', 'default', 'json', '--output-file', report] : []),
    ];
let status;
try {
  const result = spawnSync('pnpm', command, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  status = result.status ?? 1;
  if (report && status === 0) {
    const counts = existsSync(report) ? JSON.parse(readFileSync(report, 'utf8')) : {};
    if (!((counts.numPassedTests ?? 0) + (counts.numFailedTests ?? 0))) {
      console.error('Aucun test exécuté pour ce filtre : succès refusé.');
      status = 1;
    }
  }
} finally {
  if (folder) rmSync(folder, { recursive: true, force: true });
}
process.exit(status);
