import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { randomBytes, randomUUID } from 'node:crypto';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env: ${name} (see tests/db/load-env.ts)`);
  }
  return value;
}

const url = requireEnv('SUPABASE_URL');
const publishableKey = requireEnv('SUPABASE_PUBLISHABLE_KEY');
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

/**
 * Client with the secret key: bypasses every security rule. Tests use it only to set up, inspect
 * and clean up, never to check what a normal user can do.
 */
export const admin = createClient(url, requireEnv('SUPABASE_SECRET_KEY'), noSession);

/** Client with only the publishable key and no session: a signed-out visitor. */
export function anonClient(): SupabaseClient {
  return createClient(url, publishableKey, noSession);
}

export type TestUser = { client: SupabaseClient; userId: string };

const createdUserIds = new Set<string>();

/** Creates a confirmed throwaway user and returns a client signed in as that user. */
export async function createTestUser(): Promise<TestUser> {
  const email = `db-test-${randomUUID()}@example.com`;
  const password = `${randomUUID()}-Aa1!`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) {
    throw error;
  }
  createdUserIds.add(data.user.id);

  const client = anonClient();
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) {
    throw signInError;
  }
  return { client, userId: data.user.id };
}

/** Deletes every user created by this test file, their photos, and (by cascade) their rows. */
export async function deleteTestUsers(): Promise<void> {
  for (const userId of createdUserIds) {
    for (const bucket of ['car-photos', 'avatars']) {
      const { data: objects } = await admin.storage.from(bucket).list(userId);
      if (objects && objects.length > 0) {
        await admin.storage.from(bucket).remove(objects.map((o) => `${userId}/${o.name}`));
      }
    }
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) {
      throw error;
    }
    createdUserIds.delete(userId);
  }
}

/** A valid, practically unique username (lowercase, 10 characters). */
export function uniqueUsername(prefix = 't'): string {
  return `${prefix}_${randomBytes(4).toString('hex')}`;
}

/** Creates the user's own profile through their own client. */
export async function createProfile(user: TestUser, username = uniqueUsername()): Promise<string> {
  const { error } = await user.client
    .from('profiles')
    .insert({ id: user.userId, username, display_name: 'Test driver' });
  if (error) {
    throw error;
  }
  return username;
}

/** A tiny file with a JPEG header; storage rules check the declared type and size, not pixels. */
export function fakeJpeg(bytes = 64): Uint8Array {
  const file = new Uint8Array(bytes);
  file.set([0xff, 0xd8, 0xff, 0xe0], 0);
  file.set([0xff, 0xd9], bytes - 2);
  return file;
}
