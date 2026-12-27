import stylistic from '@stylistic/eslint-plugin';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import importPlugin from 'eslint-plugin-import';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([ '**/dist/', '**/.next/', '**/next-env.d.ts', 'playwright-report/', 'test-results/' ]),
  {
    files: [ 'apps/web/**/*.{ts,tsx}' ],
    extends: [ nextVitals, nextTypescript ],
    settings: { next: { rootDir: 'apps/web' } },
  },
  {
    files: [ 'apps/api/**/*.ts', 'e2e/**/*.ts', '*.ts' ],
    extends: [ tseslint.configs.recommended ],
  },
  {
    files: [ '**/*.{ts,tsx,mjs}' ],
    plugins: { import: importPlugin, '@stylistic': stylistic },
    rules: {
      // packages, project files, icons, styles
      'import/order': [
        'error',
        {
          groups: [ [ 'builtin', 'external' ], [ 'internal', 'parent', 'sibling', 'index' ] ],
          pathGroups: [
            { pattern: '{,./,../}**/*.svg', group: 'index', position: 'after' },
            { pattern: '{,./,../}**/*.css', group: 'index', position: 'after' },
            { pattern: '@/**', group: 'internal' },
          ],
          // by default, the groups above skip styles from packages
          pathGroupsExcludedImportTypes: [],
          warnOnUnassignedImports: true,
          'newlines-between': 'always',
        },
      ],
      '@stylistic/semi': 'error',
      '@stylistic/quotes': [ 'error', 'single', { avoidEscape: true } ],
      '@stylistic/indent': [ 'error', 2 ],
      '@stylistic/list-style': [
        'error',
        {
          singleLine: { spacing: 'always' },
          overrides: { '()': 'off', '<>': 'off' },
        },
      ],
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' },
        { blankLine: 'always', prev: [ 'if', 'for', 'const', 'let' ], next: '*' },
        { blankLine: 'any', prev: [ 'const', 'let' ], next: [ 'const', 'let' ] },
      ],
    },
  },
  {
    files: [ '**/*.{ts,tsx}' ],
    rules: {
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: [ 'interface', 'typeAlias' ],
          format: [ 'PascalCase' ],
          prefix: [ 'I' ],
          // extends an interface of Vitest, the name cannot be changed
          filter: { regex: '^ProvidedContext$', match: false },
        },
      ],
    },
  },
]);
