import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';

/**
 * Loads the private database-test settings from `mobile/.env.test.local` (git-ignored):
 * SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY. The names deliberately lack the
 * EXPO_PUBLIC_ prefix so Expo never treats them as app configuration.
 *
 * Values are assigned to this test file's own `process.env` (Jest gives each file a copy), which is
 * why `process.loadEnvFile` is not used: it writes to the real process environment instead.
 */
const envFile = path.join(__dirname, '..', '..', '.env.test.local');

let contents: string;
try {
  contents = readFileSync(envFile, 'utf8');
} catch {
  throw new Error(
    `Missing ${envFile}. Database tests need SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and ` +
      'SUPABASE_SECRET_KEY for the overtake-dev project.',
  );
}
Object.assign(process.env, parseEnv(contents));
