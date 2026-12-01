import { fireEvent, render, screen } from '@testing-library/react-native';

import { GoogleSignInButton } from '../GoogleSignInButton';
import { signInWithGoogle } from '../googleSignIn';

jest.mock('../googleSignIn', () => ({ signInWithGoogle: jest.fn() }));

const mockSignIn = signInWithGoogle as jest.Mock;

beforeEach(() => {
  mockSignIn.mockReset();
});

describe('Google sign-in button', () => {
  it('shows the Google G next to the label', async () => {
    await render(<GoogleSignInButton />);

    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(screen.getByTestId('button-icon')).toBeTruthy();
  });

  it('starts Google sign-in once, even when tapped twice', async () => {
    let finish: (value: { ok: true }) => void = () => {};
    mockSignIn.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    await render(<GoogleSignInButton />);

    const button = screen.getByRole('button', { name: 'Continue with Google' });
    await fireEvent.press(button);
    await fireEvent.press(button);
    finish({ ok: true });

    expect(mockSignIn).toHaveBeenCalledTimes(1);
  });

  it('shows nothing when the user backs out of the account picker', async () => {
    mockSignIn.mockResolvedValue({ ok: false, cancelled: true });
    await render(<GoogleSignInButton />);

    await fireEvent.press(screen.getByRole('button', { name: 'Continue with Google' }));

    expect(screen.queryByText(/try again/i)).toBeNull();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeEnabled();
  });

  it('shows the friendly error, and clears it on the next try', async () => {
    mockSignIn.mockResolvedValueOnce({ ok: false, message: 'No internet connection. Try again' });
    await render(<GoogleSignInButton />);

    await fireEvent.press(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(await screen.findByText('No internet connection. Try again')).toBeTruthy();

    mockSignIn.mockResolvedValueOnce({ ok: false, cancelled: true });
    await fireEvent.press(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(screen.queryByText('No internet connection. Try again')).toBeNull();
  });
});
