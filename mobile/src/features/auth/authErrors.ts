const TOO_MANY = 'Too many attempts. Try again in a few minutes';
const FALLBACK = 'Something went wrong. Try again';

/** Supabase Auth error codes → messages shown to users (never the raw server text). */
const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Wrong email or password',
  user_already_exists: 'An account with this email already exists',
  email_exists: 'An account with this email already exists',
  over_email_send_rate_limit: TOO_MANY,
  over_request_rate_limit: TOO_MANY,
  email_not_confirmed: 'Confirm your email first: tap the link we sent you',
  weak_password: 'Choose a stronger password: 8+ characters with a letter and a number',
  same_password: 'Choose a password different from your current one',
  otp_expired: 'That link has expired or was already used. Request a new one',
  email_address_invalid: 'Enter a valid email',
};

export function mapAuthError(e: { code?: string; message?: string; name?: string }): string {
  if (e.name === 'AuthRetryableFetchError') {
    return 'No internet connection. Try again';
  }
  return (e.code && MESSAGES[e.code]) || FALLBACK;
}
