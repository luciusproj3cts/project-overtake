import { fireEvent, render, screen } from '@testing-library/react-native';

import SignInScreen from '../../../../app/(auth)/sign-in';
import { signInWithEmail } from '../authService';

jest.mock('../authService', () => ({ signInWithEmail: jest.fn() }));
// Google sign-in talks to a native module; its own tests cover it.
jest.mock('../googleSignIn', () => ({ signInWithGoogle: jest.fn() }));
jest.mock('expo-linking', () => ({ useLinkingURL: () => mockLinkingUrl }));
// Stand-in for Expo Router's Link: renders its text (React Native needs text inside <Text>).
jest.mock('expo-router', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Link: ({ children }: { children: string }) => createElement(Text, null, children) };
});

let mockLinkingUrl: string | null = null;
const mockSignIn = signInWithEmail as jest.Mock;

async function fill(email: string, password: string) {
  await fireEvent.changeText(screen.getByLabelText('Email'), email);
  await fireEvent.changeText(screen.getByLabelText('Password'), password);
}

beforeEach(() => {
  mockSignIn.mockReset();
  mockLinkingUrl = null;
});

describe('Sign in screen', () => {
  it('checks the email before contacting the server', async () => {
    await render(<SignInScreen />);
    await fill('nope', 'abc12345');

    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Enter a valid email')).toBeTruthy();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('signs in once, even when the button is tapped twice', async () => {
    let finish: (value: { ok: true }) => void = () => {};
    mockSignIn.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    await render(<SignInScreen />);
    await fill('driver@example.com', 'abc12345');

    const button = screen.getByRole('button', { name: 'Sign in' });
    await fireEvent.press(button);
    await fireEvent.press(button);
    finish({ ok: true });

    expect(mockSignIn).toHaveBeenCalledTimes(1);
    expect(mockSignIn).toHaveBeenCalledWith('driver@example.com', 'abc12345');
  });

  it('shows the friendly error message', async () => {
    mockSignIn.mockResolvedValue({ ok: false, message: 'Wrong email or password' });
    await render(<SignInScreen />);
    await fill('driver@example.com', 'abc12345');

    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Wrong email or password')).toBeTruthy();
  });

  it('offers Google sign-in as an alternative', async () => {
    await render(<SignInScreen />);

    expect(screen.getByText('OR')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
  });

  it('explains an expired email link it was opened from', async () => {
    mockLinkingUrl = 'overtake://sign-in#error=access_denied&error_code=otp_expired';

    await render(<SignInScreen />);

    expect(
      screen.getByText('That link has expired or was already used. Request a new one'),
    ).toBeTruthy();
  });
});
