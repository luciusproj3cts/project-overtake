import { deletePhoto, publicPhotoUrl, replacePhoto, uploadPhoto } from '../uploadPhoto';

const mockBucket = {
  upload: jest.fn(),
  remove: jest.fn(),
  getPublicUrl: jest.fn(),
};
const mockStorage = { from: jest.fn(() => mockBucket) };
const mockDeleteLocal = jest.fn();

jest.mock('../../../lib/supabase', () => ({
  supabase: {
    get storage() {
      return mockStorage;
    },
  },
}));
jest.mock('expo-crypto', () => ({ randomUUID: () => '0b5f3c1e-8a2d-4c6b-9e7f-1a2b3c4d5e6f' }));
jest.mock('expo-file-system', () => ({
  File: class {
    uri: string;
    constructor(uri: string) {
      this.uri = uri;
    }
    async arrayBuffer() {
      return new ArrayBuffer(8);
    }
    delete() {
      mockDeleteLocal(this.uri);
    }
  },
}));

const USER = 'a1b2c3d4-0000-4000-8000-000000000001';

beforeEach(() => {
  jest.clearAllMocks();
  mockBucket.upload.mockResolvedValue({ data: { path: 'x' }, error: null });
  mockBucket.remove.mockResolvedValue({ data: [], error: null });
});

describe('uploadPhoto', () => {
  it("stores a JPEG in the user's own folder under a random name", async () => {
    const path = await uploadPhoto('car-photos', USER, 'file:///cache/out.jpg');

    expect(path).toMatch(new RegExp(`^${USER}/[0-9a-f-]{36}\\.jpg$`));
    expect(mockStorage.from).toHaveBeenCalledWith('car-photos');
    expect(mockBucket.upload).toHaveBeenCalledWith(path, expect.any(ArrayBuffer), {
      contentType: 'image/jpeg',
      upsert: false,
    });
  });

  it('removes the prepared copy from the phone once uploaded', async () => {
    await uploadPhoto('avatars', USER, 'file:///cache/out.jpg');

    expect(mockDeleteLocal).toHaveBeenCalledWith('file:///cache/out.jpg');
  });

  it('keeps the prepared copy for a retry when the upload fails', async () => {
    mockBucket.upload.mockResolvedValue({
      data: null,
      error: { message: 'Network request failed' },
    });

    await expect(uploadPhoto('avatars', USER, 'file:///cache/out.jpg')).rejects.toThrow(
      'Photo upload failed. Check your connection and try again',
    );
    expect(mockDeleteLocal).not.toHaveBeenCalled();
  });
});

describe('replacePhoto (one photo per car or profile)', () => {
  it('uploads the new photo, saves it, then deletes the old file', async () => {
    const attach = jest.fn().mockResolvedValue(undefined);

    const path = await replacePhoto(
      'car-photos',
      USER,
      'file:///cache/new.jpg',
      `${USER}/old.jpg`,
      attach,
    );

    expect(attach).toHaveBeenCalledWith(path);
    expect(mockBucket.remove).toHaveBeenCalledWith([`${USER}/old.jpg`]);
    expect(attach.mock.invocationCallOrder[0]).toBeLessThan(
      mockBucket.remove.mock.invocationCallOrder[0],
    );
  });

  it('keeps the old photo and removes the new upload when saving fails', async () => {
    const attach = jest.fn().mockRejectedValue(new Error('save failed'));

    await expect(
      replacePhoto('car-photos', USER, 'file:///cache/new.jpg', `${USER}/old.jpg`, attach),
    ).rejects.toThrow('save failed');

    const newPath = mockBucket.upload.mock.calls[0][0];
    expect(mockBucket.remove).toHaveBeenCalledTimes(1);
    expect(mockBucket.remove).toHaveBeenCalledWith([newPath]);
  });

  it('still succeeds when the old file cannot be deleted', async () => {
    mockBucket.remove.mockResolvedValue({ data: null, error: { message: 'offline' } });

    await expect(
      replacePhoto('car-photos', USER, 'file:///cache/new.jpg', `${USER}/old.jpg`, jest.fn()),
    ).resolves.toMatch(/\.jpg$/);
  });

  it('works for a first photo (nothing to delete)', async () => {
    await replacePhoto('car-photos', USER, 'file:///cache/new.jpg', null, jest.fn());

    expect(mockBucket.remove).not.toHaveBeenCalled();
  });
});

describe('deletePhoto and publicPhotoUrl', () => {
  it('deletes one stored file', async () => {
    await deletePhoto('avatars', `${USER}/a.jpg`);

    expect(mockStorage.from).toHaveBeenCalledWith('avatars');
    expect(mockBucket.remove).toHaveBeenCalledWith([`${USER}/a.jpg`]);
  });

  it('reports a failed delete', async () => {
    mockBucket.remove.mockResolvedValue({ data: null, error: { message: 'denied' } });

    await expect(deletePhoto('avatars', `${USER}/a.jpg`)).rejects.toThrow();
  });

  it('builds the public link', () => {
    mockBucket.getPublicUrl.mockReturnValue({ data: { publicUrl: 'https://x/a.jpg' } });

    expect(publicPhotoUrl('car-photos', `${USER}/a.jpg`)).toBe('https://x/a.jpg');
  });
});
