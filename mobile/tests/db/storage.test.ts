import { admin, createTestUser, deleteTestUsers, fakeJpeg, type TestUser } from './helpers';

const TWO_MB = 2 * 1024 * 1024;
const jpeg = { contentType: 'image/jpeg' };

describe('photo storage: buckets and security rules', () => {
  let a: TestUser;
  let b: TestUser;

  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
  });

  afterAll(deleteTestUsers);

  it('lets a user upload a JPEG car photo into their own folder', async () => {
    const { error } = await a.client.storage
      .from('car-photos')
      .upload(`${a.userId}/car1.jpg`, fakeJpeg(), jpeg);

    expect(error).toBeNull();
  });

  it('serves car photos publicly', async () => {
    const { publicUrl } = admin.storage
      .from('car-photos')
      .getPublicUrl(`${a.userId}/car1.jpg`).data;

    const response = await fetch(publicUrl);

    expect(response.status).toBe(200);
  });

  // Each rejection is checked by its reason, so a missing bucket cannot make these pass.
  it("rejects uploads into someone else's folder", async () => {
    const { error } = await a.client.storage
      .from('car-photos')
      .upload(`${b.userId}/x.jpg`, fakeJpeg(), jpeg);

    expect(error?.message).toMatch(/row-level security/i);
  });

  it('rejects files over 1 MB', async () => {
    const { error } = await a.client.storage
      .from('car-photos')
      .upload(`${a.userId}/big.jpg`, fakeJpeg(TWO_MB), jpeg);

    expect(error?.message).toMatch(/maximum allowed size/i);
  });

  it('rejects files that are not JPEG', async () => {
    const { error } = await a.client.storage
      .from('car-photos')
      .upload(`${a.userId}/photo.png`, fakeJpeg(), { contentType: 'image/png' });

    expect(error?.message).toMatch(/mime type/i);
  });

  it("does not let a user delete someone else's photo", async () => {
    await b.client.storage.from('car-photos').remove([`${a.userId}/car1.jpg`]);

    const { data } = await admin.storage.from('car-photos').list(a.userId);
    expect(data?.map((o) => o.name)).toContain('car1.jpg');
  });

  it('applies the same rules to avatars', async () => {
    const own = await a.client.storage
      .from('avatars')
      .upload(`${a.userId}/avatar.jpg`, fakeJpeg(), jpeg);
    const other = await a.client.storage
      .from('avatars')
      .upload(`${b.userId}/avatar.jpg`, fakeJpeg(), jpeg);

    expect(own.error).toBeNull();
    expect(other.error?.message).toMatch(/row-level security/i);
  });
});
