/**
 * Email links from Supabase open the app (overtake://sign-in, overtake://reset-password) with the
 * result in the URL: tokens after `#` on success, or `error_code` when the link expired.
 */
export type AuthLink =
  | { kind: 'session'; type: string; accessToken: string; refreshToken: string }
  | { kind: 'error'; code: string | null; description: string | null };

function paramsOf(url: string): URLSearchParams {
  const hashIndex = url.indexOf('#');
  const queryIndex = url.indexOf('?');
  const fragment = hashIndex >= 0 ? url.slice(hashIndex + 1) : '';
  const query =
    queryIndex >= 0
      ? url.slice(queryIndex + 1, hashIndex > queryIndex ? hashIndex : undefined)
      : '';
  return new URLSearchParams([query, fragment].filter(Boolean).join('&'));
}

/** Reads sign-in data from an app link; null when the link carries none. */
export function parseAuthLink(url: string | null): AuthLink | null {
  if (!url) {
    return null;
  }
  const params = paramsOf(url);
  if (params.get('error') || params.get('error_code')) {
    return {
      kind: 'error',
      code: params.get('error_code'),
      description: params.get('error_description'),
    };
  }
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken) {
    return null;
  }
  return { kind: 'session', type: params.get('type') ?? '', accessToken, refreshToken };
}

/**
 * Links that should sign the user straight in (account confirmation). A password reset link must
 * not: it only lets the user choose a new password (see setNewPasswordFromLink).
 */
export function signsInFromLink(
  link: AuthLink | null,
): link is Extract<AuthLink, { kind: 'session' }> {
  return link?.kind === 'session' && link.type !== 'recovery';
}
