/** App settings read from `EXPO_PUBLIC_*` variables (see `.env.example`). */
export type Env = {
  supabaseUrl: string;
  supabasePublishableKey: string;
  /** Required from Task 7 (Google sign-in); optional until then. */
  googleWebClientId?: string;
  sentryDsn?: string;
  posthogKey?: string;
};

type Source = Record<string, string | undefined>;

function required(source: Source, name: string): string {
  const value = source[name]?.trim();
  if (!value) {
    throw new Error(`Missing env: ${name}`);
  }
  return value;
}

function optional(source: Source, name: string): string | undefined {
  const value = source[name]?.trim();
  return value ? value : undefined;
}

/** Validates the raw variables; throws `Missing env: <NAME>` for a missing required value. */
export function readEnv(source: Source): Env {
  return {
    supabaseUrl: required(source, 'EXPO_PUBLIC_SUPABASE_URL'),
    supabasePublishableKey: required(source, 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
    googleWebClientId: optional(source, 'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID'),
    sentryDsn: optional(source, 'EXPO_PUBLIC_SENTRY_DSN'),
    posthogKey: optional(source, 'EXPO_PUBLIC_POSTHOG_KEY'),
  };
}
