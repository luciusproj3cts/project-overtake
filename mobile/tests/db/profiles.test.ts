import {
  admin,
  anonClient,
  createTestUser,
  deleteTestUsers,
  type TestUser,
  uniqueUsername,
} from './helpers';

describe('profiles: security rules and constraints', () => {
  let a: TestUser;
  let b: TestUser;
  let c: TestUser;
  const nameA = uniqueUsername('a');
  const nameB = uniqueUsername('b');

  beforeAll(async () => {
    [a, b, c] = await Promise.all([createTestUser(), createTestUser(), createTestUser()]);
  });

  afterAll(deleteTestUsers);

  it('lets a user create their own profile', async () => {
    const { error } = await a.client
      .from('profiles')
      .insert({ id: a.userId, username: nameA, display_name: 'Tester A' });

    expect(error).toBeNull();
  });

  it('rejects creating a profile for someone else', async () => {
    const { error } = await a.client
      .from('profiles')
      .insert({ id: b.userId, username: uniqueUsername(), display_name: 'Not me' });

    expect(error?.code).toBe('42501');
  });

  it('treats usernames case-insensitively: an uppercase copy of a taken name is rejected', async () => {
    const { error } = await c.client
      .from('profiles')
      .insert({ id: c.userId, username: nameA.toUpperCase(), display_name: 'Tester C' });

    expect(error?.code).toBe('23505');
    expect(error?.message).toContain('profiles_username_key');
  });

  it('stores usernames in lowercase', async () => {
    const { data, error } = await b.client
      .from('profiles')
      .insert({ id: b.userId, username: nameB.toUpperCase(), display_name: 'Tester B' })
      .select('username')
      .single();

    expect(error).toBeNull();
    expect(data?.username).toBe(nameB);
  });

  it("does not let a user change someone else's profile", async () => {
    const { data, error } = await a.client
      .from('profiles')
      .update({ display_name: 'Hacked' })
      .eq('id', b.userId)
      .select();

    expect(error).toBeNull();
    expect(data).toEqual([]);
    const { data: stored } = await admin
      .from('profiles')
      .select('display_name')
      .eq('id', b.userId)
      .single();
    expect(stored?.display_name).toBe('Tester B');
  });

  it.each(['ab', 'Has Space', 'x'.repeat(21), 'bad-dash'])(
    'rejects the username %p',
    async (username) => {
      const { error } = await a.client.from('profiles').update({ username }).eq('id', a.userId);

      expect(error?.code).toBe('23514');
      expect(error?.message).toContain('profiles_username_format');
    },
  );

  it.each(['', 'x'.repeat(41)])('rejects a display name of length %#', async (displayName) => {
    const { error } = await a.client
      .from('profiles')
      .update({ display_name: displayName })
      .eq('id', a.userId);

    expect(error?.code).toBe('23514');
  });

  it('reports username availability case-insensitively', async () => {
    const taken = await a.client.rpc('is_username_available', { candidate: nameA.toUpperCase() });
    const free = await a.client.rpc('is_username_available', { candidate: uniqueUsername() });

    expect(taken.error).toBeNull();
    expect(taken.data).toBe(false);
    expect(free.data).toBe(true);
  });

  it('does not let a user delete a profile (account deletion comes in Part 6)', async () => {
    await a.client.from('profiles').delete().eq('id', a.userId);

    const { data } = await admin.from('profiles').select('id').eq('id', a.userId);
    expect(data).toHaveLength(1);
  });

  it('shows profiles to signed-in users only', async () => {
    const signedIn = await b.client.from('profiles').select('username').eq('id', a.userId);
    const signedOut = await anonClient().from('profiles').select('username');

    expect(signedIn.data).toEqual([{ username: nameA }]);
    expect(signedOut.error?.code).toBe('42501');
  });
});
