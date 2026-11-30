import { readEnv } from '../readEnv';

const complete = {
  EXPO_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
};

describe('readEnv', () => {
  it('names the first missing required setting', () => {
    expect(() => readEnv({})).toThrow('Missing env: EXPO_PUBLIC_SUPABASE_URL');
    expect(() => readEnv({ EXPO_PUBLIC_SUPABASE_URL: 'https://example.supabase.co' })).toThrow(
      'Missing env: EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    );
  });

  it('treats blank values as missing (as left by .env.example)', () => {
    expect(() => readEnv({ ...complete, EXPO_PUBLIC_SUPABASE_URL: '  ' })).toThrow(
      'Missing env: EXPO_PUBLIC_SUPABASE_URL',
    );
  });

  it('returns the settings, with optional ones undefined when blank', () => {
    expect(
      readEnv({ ...complete, EXPO_PUBLIC_SENTRY_DSN: '', EXPO_PUBLIC_POSTHOG_KEY: 'phc_x' }),
    ).toEqual({
      supabaseUrl: 'https://example.supabase.co',
      supabasePublishableKey: 'sb_publishable_example',
      googleWebClientId: undefined,
      sentryDsn: undefined,
      posthogKey: 'phc_x',
    });
  });
});
