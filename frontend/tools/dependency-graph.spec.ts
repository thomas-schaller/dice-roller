import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

function fixture(
  check: (folder: string, cruise: () => { status: number | null; stdout: string }) => void,
): void {
  const root = mkdtempSync(join(tmpdir(), 'dice-graph-'));
  const source = join(root, 'projects/dice-contracts/src');
  mkdirSync(source, { recursive: true });
  writeFileSync(join(root, 'tsconfig.eslint.json'), '{}');
  const binary = resolve('node_modules/.bin/depcruise');
  const config = join(root, '.dependency-cruiser.cjs');
  copyFileSync(resolve('.dependency-cruiser.cjs'), config);
  try {
    check(source, () => {
      const result = spawnSync(binary, ['--config', config, '--output-type', 'json', 'projects'], {
        cwd: root,
        encoding: 'utf8',
      });
      if (result.error) throw result.error;
      const report: unknown = JSON.parse(result.stdout);
      if (typeof report !== 'object' || report === null || !('summary' in report))
        throw new Error('Rapport du graphe invalide');
      const summary = report.summary as { advisedExitCode: number };
      // Le reporter JSON fournit le code conseillé sans l’appliquer au processus.
      return { status: result.status || summary.advisedExitCode, stdout: result.stdout };
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

describe('Configuration du graphe résolu', () => {
  it('accepte un graphe local puis refuse un cycle réel', () => {
    fixture((source, cruise) => {
      writeFileSync(join(source, 'a.ts'), "import { b } from './b'; export const a = b; ");
      writeFileSync(join(source, 'b.ts'), 'export const b = 1;');
      const baseline = cruise();
      expect(baseline.stdout).toContain('projects/dice-contracts/src/a.ts');
      expect(baseline.status).toBe(0);
      writeFileSync(join(source, 'b.ts'), "import { a } from './a'; export const b = a; ");
      const result = cruise();
      expect(result.status).not.toBe(0);
      expect(result.stdout).toContain('no-cycles');
    });
  });
  it('détecte une dépendance interdite importée seulement comme type', () => {
    fixture((source, cruise) => {
      const other = resolve(source, '../../dice-ui/src');
      mkdirSync(other, { recursive: true });
      writeFileSync(join(other, 'model.ts'), 'export interface Model { readonly value: number; }');
      writeFileSync(
        join(source, 'a.ts'),
        "import type { Model } from '../../dice-ui/src/model'; export type Forbidden = Model;",
      );
      const result = cruise();
      expect(result.status).not.toBe(0);
      expect(result.stdout).toContain('dependencies-dice-contracts');
    });
  });
});
