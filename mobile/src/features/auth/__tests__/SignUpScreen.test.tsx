import { fireEvent, render, screen } from '@testing-library/react-native';

import SignUpScreen from '../../../../app/(auth)/sign-up';
import { signUpWithEmail } from '../authService';

jest.mock('../authService', () => ({ signUpWithEmail: jest.fn(), resendConfirmation: jest.fn() }));
// Google sign-in talks to a native module; its own tests cover it.
jest.mock('../googleSignIn', () => ({ signInWithGoogle: jest.fn() }));
// Stand-in for Expo Router's Link: renders its text (React Native needs text inside <Text>).
jest.mock('expo-router', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Link: ({ children }: { children: string }) => createElement(Text, null, children) };
});

const mockSignUp = signUpWithEmail as jest.Mock;

beforeEach(() => {
  mockSignUp.mockReset();
});

describe('Create account screen', () => {
  it('offers Google sign-up as an alternative', async () => {
    await render(<SignUpScreen />);

    expect(screen.getByText('OR')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
  });

  it('switches to "Check your email" once the account is created', async () => {
    mockSignUp.mockResolvedValue({ ok: true, needsConfirmation: true });
    await render(<SignUpScreen />);
    await fireEvent.changeText(screen.getByLabelText('Email'), 'driver@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'abc12345');

    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('CHECK YOUR EMAIL')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Continue with Google' })).toBeNull();
  });
});
