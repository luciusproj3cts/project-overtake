import { mapAuthError } from '../authErrors';

describe('mapAuthError', () => {
  it.each([
    ['invalid_credentials', 'Wrong email or password'],
    ['user_already_exists', 'An account with this email already exists'],
    ['over_email_send_rate_limit', 'Too many attempts. Try again in a few minutes'],
    ['over_request_rate_limit', 'Too many attempts. Try again in a few minutes'],
    ['email_not_confirmed', 'Confirm your email first: tap the link we sent you'],
    ['weak_password', 'Choose a stronger password: 8+ characters with a letter and a number'],
    ['same_password', 'Choose a password different from your current one'],
    ['otp_expired', 'That link has expired or was already used. Request a new one'],
    ['email_address_invalid', 'Enter a valid email'],
  ])('maps %s', (code, message) => {
    expect(mapAuthError({ code })).toBe(message);
  });

  it('explains a missing connection', () => {
    expect(
      mapAuthError({ name: 'AuthRetryableFetchError', message: 'Network request failed' }),
    ).toBe('No internet connection. Try again');
  });

  it('falls back to a friendly message, never the raw error', () => {
    expect(mapAuthError({})).toBe('Something went wrong. Try again');
    expect(mapAuthError({ code: 'unexpected_failure', message: 'pq: relation...' })).toBe(
      'Something went wrong. Try again',
    );
  });
});
