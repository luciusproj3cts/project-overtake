// Form checks run on the phone before anything is sent. The server enforces the same password
// policy (minimum 8, letters and digits), so these only give faster, friendlier feedback.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** null when the email looks valid, otherwise the message to show. */
export function validateEmail(value: string): string | null {
  return EMAIL.test(value.trim()) ? null : 'Enter a valid email';
}

/** null when the password meets the rules: 8+ characters with at least one letter and one number. */
export function validatePassword(value: string): string | null {
  if (value.length < 8) {
    return 'At least 8 characters';
  }
  if (!/[0-9]/.test(value)) {
    return 'Include a number';
  }
  if (!/[A-Za-z]/.test(value)) {
    return 'Include a letter';
  }
  return null;
}
