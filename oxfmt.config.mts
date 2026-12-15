import oxfmtConfig from '@readme/oxlint-config/oxfmt';
import { defineConfig } from 'oxfmt';

export default defineConfig(
  Object.assign(structuredClone(oxfmtConfig), {
    ignorePatterns: ['openapi.json', 'bin/openapi/openapiBase.json'],
  }),
);
