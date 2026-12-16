import oxlintConfig from '@readme/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [oxlintConfig],
  options: {
    reportUnusedDisableDirectives: 'error',
  },
  ignorePatterns: ['openapi.json'],
  env: {
    es2022: true,
    node: true,
  },
  overrides: [
    {
      // The CLI talks to people through the console.
      files: ['bin/cli/**/*.js'],
      rules: {
        'no-console': 'off',
      },
    },
    {
      files: ['public/**/*.js'],
      env: {
        browser: true,
        jquery: true,
        node: false,
      },
      rules: {
        // The front-end script relies on hoisted function declarations.
        'no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
      },
    },
  ],
});
