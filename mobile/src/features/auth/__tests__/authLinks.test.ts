import { parseAuthLink, signsInFromLink } from '../authLinks';

const tokens = 'access_token=AT&expires_in=3600&refresh_token=RT&token_type=bearer';

describe('parseAuthLink', () => {
  it('reads the tokens from a sign-up confirmation link', () => {
    expect(parseAuthLink(`overtake://sign-in#${tokens}&type=signup`)).toEqual({
      kind: 'session',
      type: 'signup',
      accessToken: 'AT',
      refreshToken: 'RT',
    });
  });

  it('reads the tokens from a password reset link', () => {
    expect(parseAuthLink(`overtake://reset-password#${tokens}&type=recovery`)).toMatchObject({
      kind: 'session',
      type: 'recovery',
    });
  });

  it('reports an expired or used link', () => {
    const url =
      'overtake://sign-in#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired';

    expect(parseAuthLink(url)).toEqual({
      kind: 'error',
      code: 'otp_expired',
      description: 'Email link is invalid or has expired',
    });
  });

  it('also finds errors in the query string', () => {
    expect(
      parseAuthLink('overtake://sign-in?error=access_denied&error_code=otp_expired'),
    ).toMatchObject({ kind: 'error', code: 'otp_expired' });
  });

  it('ignores links that carry no sign-in data', () => {
    expect(parseAuthLink(null)).toBeNull();
    expect(parseAuthLink('overtake://drive')).toBeNull();
    expect(parseAuthLink('overtake://sign-in#access_token=AT&type=signup')).toBeNull();
  });
});

describe('signsInFromLink', () => {
  it('signs in from a confirmation link but not from a password reset link', () => {
    expect(signsInFromLink(parseAuthLink(`overtake://sign-in#${tokens}&type=signup`))).toBe(true);
    expect(
      signsInFromLink(parseAuthLink(`overtake://reset-password#${tokens}&type=recovery`)),
    ).toBe(false);
    expect(signsInFromLink(null)).toBe(false);
  });
});
