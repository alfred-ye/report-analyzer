import pluginPrettier from 'eslint-plugin-prettier';
import eslintConfigPrettier from 'eslint-config-prettier';
import typescriptEslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';

export default [
  {
    name: 'app/source-files',
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: process.cwd(),
      },
    },
    plugins: {
      '@typescript-eslint': typescriptEslint,
      prettier: pluginPrettier,
    },
    rules: {
      'prettier/prettier': 'error',
      ...typescriptEslint.configs.recommended.rules,
    },
  },

  {
    name: 'app/test-files',
    files: ['tests/**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: process.cwd(),
      },
    },
    plugins: {
      '@typescript-eslint': typescriptEslint,
      prettier: pluginPrettier,
    },
    rules: {
      'prettier/prettier': 'error',
      ...typescriptEslint.configs.recommended.rules,
    },
  },

  eslintConfigPrettier,

  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/node_modules/**', '**/*.d.ts', '**/examples/**'],
  },
];
