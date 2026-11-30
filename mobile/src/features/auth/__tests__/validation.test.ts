import { validateEmail, validatePassword } from '../validation';

describe('validateEmail', () => {
  it.each(['a@b.co', ' driver@example.com ', 'first.last+tag@mail.my'])('accepts %p', (email) => {
    expect(validateEmail(email)).toBeNull();
  });

  it.each(['nope', '', 'a@b', 'a b@c.co', '@example.com'])('rejects %p', (email) => {
    expect(validateEmail(email)).toBe('Enter a valid email');
  });
});

describe('validatePassword', () => {
  it('needs at least 8 characters', () => {
    expect(validatePassword('short1')).toBe('At least 8 characters');
  });

  it('needs a number', () => {
    expect(validatePassword('longpassword')).toBe('Include a number');
  });

  it('needs a letter', () => {
    expect(validatePassword('12345678')).toBe('Include a letter');
  });

  it('accepts 8+ characters with a letter and a number', () => {
    expect(validatePassword('abc12345')).toBeNull();
  });
});
