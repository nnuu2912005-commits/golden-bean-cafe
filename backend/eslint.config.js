import js from '@eslint/js';
import globals from 'globals';

/** Flat ESLint config for the Express backend (Node 18+/ESM). */
export default [
  {
    ignores: [
      'node_modules/**',
      'prisma/migrations/**',
      'prisma/sqlite/migrations/**',
      'coverage/**',
    ],
  },

  js.configs.recommended,

  {
    files: ['src/**/*.js', 'prisma/seed.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      'no-console': 'off', // console is the supervisor's logger (server.js, errorHandler)
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
      'no-useless-catch': 'warn',
    },
  },

  {
    files: ['tests/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
];
