import { pickPhoto } from '../pickPhoto';

const mockPicker = {
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
};

jest.mock('expo-image-picker', () => ({
  get requestCameraPermissionsAsync() {
    return mockPicker.requestCameraPermissionsAsync;
  },
  get launchCameraAsync() {
    return mockPicker.launchCameraAsync;
  },
  get launchImageLibraryAsync() {
    return mockPicker.launchImageLibraryAsync;
  },
}));

const picked = { canceled: false, assets: [{ uri: 'file:///picked.jpg', width: 10, height: 10 }] };

beforeEach(() => {
  jest.clearAllMocks();
  mockPicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
  mockPicker.launchCameraAsync.mockResolvedValue(picked);
  mockPicker.launchImageLibraryAsync.mockResolvedValue(picked);
});

describe('pickPhoto', () => {
  it('opens the photo picker (no permission needed) for photos only, at full quality', async () => {
    expect(await pickPhoto('library')).toBe('file:///picked.jpg');

    expect(mockPicker.launchImageLibraryAsync).toHaveBeenCalledWith({
      mediaTypes: ['images'],
      quality: 1,
    });
    expect(mockPicker.requestCameraPermissionsAsync).not.toHaveBeenCalled();
  });

  it('asks for the camera before taking a photo', async () => {
    expect(await pickPhoto('camera')).toBe('file:///picked.jpg');

    expect(mockPicker.requestCameraPermissionsAsync).toHaveBeenCalled();
    expect(mockPicker.launchCameraAsync).toHaveBeenCalledWith({
      mediaTypes: ['images'],
      quality: 1,
    });
  });

  it('returns null when the camera is not allowed', async () => {
    mockPicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false });

    expect(await pickPhoto('camera')).toBeNull();
    expect(mockPicker.launchCameraAsync).not.toHaveBeenCalled();
  });

  it('returns null when the user backs out', async () => {
    mockPicker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null });

    expect(await pickPhoto('library')).toBeNull();
  });
});
