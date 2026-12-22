import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  test: {
    maxWorkers: 1,
    fileParallelism: false,
    projects: [
      ...['dice-contracts', 'dice-application', 'dice-animation'].map((name) => ({
        test: { name, environment: 'node', include: [`projects/${name}/src/**/*.spec.ts`] },
      })),
      {
        test: {
          name: 'tooling',
          environment: 'node',
          testTimeout: 20000,
          include: ['tools/**/*.spec.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      include: ['projects/dice-{contracts,application,animation}/src/**/*.ts'],
      exclude: ['**/*.spec.ts'],
    },
  },
});
