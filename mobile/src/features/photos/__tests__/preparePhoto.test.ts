import { preparePhoto, targetSize } from '../preparePhoto';

// --- Fake image editor -------------------------------------------------------------------------
// Decoding respects maxWidth/maxHeight like the real one; resize keeps the aspect ratio from the
// one side it is given; each save writes a file whose size the test chooses per quality.

type FakeRef = {
  width: number;
  height: number;
  saveAsync: jest.Mock;
  release: jest.Mock;
};

const mockSizes: Record<string, number> = {};
let mockSource = { width: 0, height: 0 };
let mockBytesByQuality: Record<number, number> = {};
const mockResize = jest.fn();
const mockManipulate = jest.fn();
const mockDelete = jest.fn();

function makeRef(width: number, height: number): FakeRef {
  return {
    width,
    height,
    release: jest.fn(),
    saveAsync: jest.fn(async ({ compress }: { compress: number }) => {
      const uri = `file:///cache/out-${width}x${height}-${compress}.jpg`;
      mockSizes[uri] = mockBytesByQuality[compress] ?? 100_000;
      return { uri, width, height };
    }),
  };
}

jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg', PNG: 'png', WEBP: 'webp' },
  ImageManipulator: {
    manipulate: (...args: unknown[]) => mockManipulate(...args),
  },
}));

jest.mock('expo-file-system', () => ({
  File: class {
    uri: string;
    constructor(uri: string) {
      this.uri = uri;
    }
    get size() {
      return mockSizes[this.uri] ?? 0;
    }
    delete() {
      mockDelete(this.uri);
    }
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockBytesByQuality = {};
  mockManipulate.mockImplementation(
    (source: string | FakeRef, options?: { maxWidth?: number; maxHeight?: number }) => {
      let size: { width: number; height: number };
      if (typeof source === 'string') {
        const scale = Math.min(
          1,
          (options?.maxWidth ?? Infinity) / mockSource.width,
          (options?.maxHeight ?? Infinity) / mockSource.height,
        );
        size = {
          width: Math.round(mockSource.width * scale),
          height: Math.round(mockSource.height * scale),
        };
      } else {
        size = { width: source.width, height: source.height };
      }
      type FakeContext = { resize: jest.Mock; renderAsync: jest.Mock };
      const context: FakeContext = {
        resize: jest.fn((r: { width?: number; height?: number }): FakeContext => {
          mockResize(r);
          size = r.width
            ? { width: r.width, height: Math.round((size.height * r.width) / size.width) }
            : { width: Math.round((size.width * r.height!) / size.height), height: r.height! };
          return context;
        }),
        renderAsync: jest.fn(async () => makeRef(size.width, size.height)),
      };
      return context;
    },
  );
});

describe('targetSize', () => {
  it('limits the longest side to 1280 px and leaves small photos alone', () => {
    expect(targetSize(2560, 1920)).toEqual({ width: 1280 });
    expect(targetSize(1920, 2560)).toEqual({ height: 1280 });
    expect(targetSize(1280, 1280)).toBeNull();
    expect(targetSize(800, 600)).toBeNull();
  });
});

describe('preparePhoto', () => {
  it('shrinks a huge landscape photo to 1280 × 960, decoding it small to save memory', async () => {
    mockSource = { width: 8000, height: 6000 };

    const result = await preparePhoto('file:///big.jpg');

    expect(mockManipulate).toHaveBeenCalledWith('file:///big.jpg', {
      maxWidth: 2560,
      maxHeight: 2560,
    });
    expect(mockResize).toHaveBeenCalledWith({ width: 1280 });
    expect(result).toMatchObject({ width: 1280, height: 960 });
  });

  it('keeps a portrait photo portrait: 3000 × 4000 becomes 960 × 1280', async () => {
    mockSource = { width: 3000, height: 4000 };

    const result = await preparePhoto('file:///portrait.jpg');

    expect(mockResize).toHaveBeenCalledWith({ height: 1280 });
    expect(result).toMatchObject({ width: 960, height: 1280 });
  });

  it('does not enlarge a small photo, but still saves it as a JPEG at quality 0.7', async () => {
    mockSource = { width: 800, height: 600 };

    const result = await preparePhoto('file:///small.png');

    expect(mockResize).not.toHaveBeenCalled();
    expect(result).toMatchObject({ width: 800, height: 600, bytes: 100_000 });
    expect(result.uri).toContain('-0.7.jpg');
  });

  it('saves again at 0.5 when the first file is over 400 KB, and deletes the big one', async () => {
    mockSource = { width: 4000, height: 3000 };
    mockBytesByQuality = { 0.7: 520_000, 0.5: 350_000 };

    const result = await preparePhoto('file:///detailed.jpg');

    expect(result.bytes).toBe(350_000);
    expect(result.bytes).toBeLessThanOrEqual(400 * 1024);
    expect(result.uri).toContain('-0.5.jpg');
    expect(mockDelete).toHaveBeenCalledWith('file:///cache/out-1280x960-0.7.jpg');
  });

  it('tries 0.3 as a last resort so the photo always ends up within 400 KB', async () => {
    mockSource = { width: 4000, height: 3000 };
    mockBytesByQuality = { 0.7: 700_000, 0.5: 450_000, 0.3: 300_000 };

    const result = await preparePhoto('file:///noisy.jpg');

    expect(result.bytes).toBe(300_000);
  });
});
