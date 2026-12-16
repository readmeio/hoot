import oxfmtConfig from '@readme/oxlint-config/oxfmt';
import { defineConfig } from 'oxfmt';

export default defineConfig(
  Object.assign(structuredClone(oxfmtConfig), {
    sortImports: {
      ...oxfmtConfig.sortImports,
      customGroups: [
        {
          // `dotenv/config` **must** be loaded before all other code because it loads the `.env`
          // file that the rest of the application reads its configuration from.
          groupName: 'dotenv',
          selector: 'import',
          elementNamePattern: ['dotenv/config'],
        },
      ],
      groups: ['type', 'dotenv', 'builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
    },
    ignorePatterns: ['openapi.json'],
  }),
);
