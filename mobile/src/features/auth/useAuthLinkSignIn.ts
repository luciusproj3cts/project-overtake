import { useLinkingURL } from 'expo-linking';
import { useEffect } from 'react';

import { parseAuthLink, signsInFromLink } from './authLinks';
import { completeSignInFromLink } from './authService';

const handledLinks = new Set<string>();

/**
 * When the app is opened from an account-confirmation email, signs the user in with the link's
 * tokens (once per link). Password-reset links are left to the reset screen.
 */
export function useAuthLinkSignIn(): void {
  const url = useLinkingURL();

  useEffect(() => {
    const link = parseAuthLink(url);
    if (url && signsInFromLink(link) && !handledLinks.has(url)) {
      handledLinks.add(url);
      void completeSignInFromLink(link);
    }
  }, [url]);
}
