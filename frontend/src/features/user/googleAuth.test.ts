import { describe, expect, it } from 'vitest';
import { getGoogleEmail } from './googleAuth';

describe('getGoogleEmail', () => {
  it('extracts and normalizes the Google account email', () => {
    const payload = btoa(JSON.stringify({ email: ' Sam@Example.com ' }));

    const credential = `header.${payload}.signature`;

    expect(getGoogleEmail(credential)).toBe('sam@example.com');
  });

  it('rejects a credential without a payload', () => {
    expect(() => getGoogleEmail('invalid')).toThrow();
  });

  it('rejects a payload without an email', () => {
    const payload = btoa(JSON.stringify({}));

    expect(() => getGoogleEmail(`header.${payload}.signature`)).toThrow();
  });

  it('rejects a malformed payload', () => {
    expect(() => getGoogleEmail('header.@@@.signature')).toThrow();
  });
});
