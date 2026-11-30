/**
 * Database tests (`npm run test:db`). They run against the overtake-dev Supabase project using the
 * keys in `.env.test.local` (git-ignored), create throwaway users and delete them afterwards.
 * Run in band (one file at a time) so tests never race each other on shared rows.
 *
 * @type {import('jest').Config}
 */
module.exports = {
  preset: 'jest-expo/node',
  roots: ['<rootDir>/tests/db'],
  setupFiles: ['<rootDir>/tests/db/load-env.ts'],
  testTimeout: 30000,
};
