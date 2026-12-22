import js from '@eslint/js';
import ts from 'typescript-eslint';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import { boundary } from './tools/architecture-rule.mjs';

export default ts.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      'projects/dice-android/android/**',
      '.angular/**',
      'coverage/**',
      'work/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  {
    files: ['**/*.mjs', '**/*.cjs'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.ts'],
    extends: [
      js.configs.recommended,
      ...ts.configs.recommendedTypeChecked,
      ...angular.configs.tsRecommended,
    ],
    languageOptions: {
      parserOptions: { project: './tsconfig.eslint.json', tsconfigRootDir: import.meta.dirname },
    },
    processor: angular.processInlineTemplates,
    plugins: { architecture: { rules: { boundary } } },
    rules: { 'architecture/boundary': 'error', '@typescript-eslint/no-floating-promises': 'error' },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
  },
  prettier,
);
