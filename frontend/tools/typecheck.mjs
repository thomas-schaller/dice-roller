import { execFileSync } from 'node:child_process';
import { globSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(await readFile(new URL('../angular.json', import.meta.url), 'utf8'));
for (const file of globSync('projects/*/tsconfig.{lib,app}.json', { cwd: root })) {
  const name = file.split('/')[1];
  const compiler = config.projects[name] ? 'ngc' : 'tsc';
  console.log(`Typage : ${name}`);
  execFileSync('pnpm', ['exec', compiler, '-p', file, '--noEmit'], { cwd: root, stdio: 'inherit' });
  if (globSync(`projects/${name}/src/**/*.spec.ts`, { cwd: root }).length) {
    execFileSync(
      'pnpm',
      ['exec', compiler, '-p', `projects/${name}/tsconfig.spec.json`, '--noEmit'],
      { cwd: root, stdio: 'inherit' },
    );
  }
}
execFileSync('pnpm', ['exec', 'tsc', '-p', 'tsconfig.eslint.json'], {
  cwd: root,
  stdio: 'inherit',
});
