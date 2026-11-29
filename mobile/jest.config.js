/**
 * Unit/component tests (`npm test`). Database tests in `tests/db/` run separately with
 * `npm run test:db` (their own config is added in Task 4) because they talk to Supabase.
 *
 * @type {import('jest').Config}
 */
module.exports = {
  preset: 'jest-expo',
  testPathIgnorePatterns: ['/node_modules/', '/tests/db/'],
};
