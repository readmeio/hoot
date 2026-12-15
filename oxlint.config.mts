import oxlintConfig from '@readme/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [oxlintConfig],
  options: {
    reportUnusedDisableDirectives: 'error',
  },
  ignorePatterns: ['openapi.json', 'bin/openapi/openapiBase.json'],
  categories: {
    suspicious: 'error',
  },
  env: {
    commonjs: true,
    es2022: true,
    node: true,
  },
  overrides: [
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
