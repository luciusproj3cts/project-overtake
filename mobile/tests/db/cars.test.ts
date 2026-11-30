import { admin, createProfile, createTestUser, deleteTestUsers, type TestUser } from './helpers';

const car = (ownerId: string, n: number) => ({
  owner_id: ownerId,
  make: 'Perodua',
  model: `Myvi ${n}`,
});

async function carCount(ownerId: string): Promise<number> {
  const { count } = await admin
    .from('cars')
    .select('id', { count: 'exact', head: true })
    .eq('owner_id', ownerId);
  return count ?? -1;
}

describe('cars: security rules and the 3-car limit', () => {
  let a: TestUser;
  let b: TestUser;
  let c: TestUser;

  beforeAll(async () => {
    [a, b, c] = await Promise.all([createTestUser(), createTestUser(), createTestUser()]);
    await Promise.all([createProfile(a), createProfile(b), createProfile(c)]);
  });

  afterAll(deleteTestUsers);

  it('allows 3 cars and rejects a 4th with MAX_CARS_REACHED', async () => {
    for (const n of [1, 2, 3]) {
      const { error } = await a.client.from('cars').insert(car(a.userId, n));
      expect(error).toBeNull();
    }

    const { error } = await a.client.from('cars').insert(car(a.userId, 4));

    expect(error?.message).toContain('MAX_CARS_REACHED');
    expect(await carCount(a.userId)).toBe(3);
  });

  it('still allows only 3 cars when two are added at the same moment', async () => {
    for (const n of [1, 2]) {
      await c.client.from('cars').insert(car(c.userId, n));
    }

    const results = await Promise.all([
      c.client.from('cars').insert(car(c.userId, 3)),
      c.client.from('cars').insert(car(c.userId, 4)),
    ]);

    expect(results.filter((r) => r.error === null)).toHaveLength(1);
    expect(results.find((r) => r.error)?.error?.message).toContain('MAX_CARS_REACHED');
    expect(await carCount(c.userId)).toBe(3);
  });

  it('rejects adding a car for someone else', async () => {
    const { error } = await a.client.from('cars').insert(car(b.userId, 1));

    expect(error).not.toBeNull();
    expect(await carCount(b.userId)).toBe(0);
  });

  it("does not let a user delete someone else's car", async () => {
    const { data, error } = await b.client.from('cars').delete().eq('owner_id', a.userId).select();

    expect(error).toBeNull();
    expect(data).toEqual([]);
    expect(await carCount(a.userId)).toBe(3);
  });

  it('does not let a user hand a car over to someone else', async () => {
    const { data: cars } = await a.client.from('cars').select('id').eq('owner_id', a.userId);

    const { error } = await a.client
      .from('cars')
      .update({ owner_id: b.userId })
      .eq('id', cars![0].id);

    expect(error).not.toBeNull();
    expect(await carCount(a.userId)).toBe(3);
  });

  it('allows only one default car per user', async () => {
    const { data: cars } = await a.client
      .from('cars')
      .select('id')
      .eq('owner_id', a.userId)
      .order('created_at');

    const first = await a.client.from('cars').update({ is_default: true }).eq('id', cars![0].id);
    const second = await a.client.from('cars').update({ is_default: true }).eq('id', cars![1].id);

    expect(first.error).toBeNull();
    expect(second.error?.code).toBe('23505');
  });

  it("lets signed-in users see other users' cars (public profile)", async () => {
    const { data, error } = await b.client.from('cars').select('id').eq('owner_id', a.userId);

    expect(error).toBeNull();
    expect(data).toHaveLength(3);
  });

  it.each([
    ['a year before 1950', { year: 1949 }],
    ['an empty make', { make: '' }],
    ['a nickname over 30 characters', { nickname: 'n'.repeat(31) }],
  ])('rejects %s', async (_label, change) => {
    const { error } = await b.client.from('cars').insert({ ...car(b.userId, 1), ...change });

    expect(error?.code).toBe('23514');
  });
});
