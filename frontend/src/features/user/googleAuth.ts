export function getGoogleClientId(): string {
  return import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '';
}

// Reads the email for the password login step
// Google identity verification remains the backend's responsibility
export function getGoogleEmail(credential: string): string {
  const payload = credential.split('.')[1];

  if (!payload) {
    throw new Error('Invalid Google credential.');
  }

  const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));

  const bytes = Uint8Array.from(decoded, (char) => char.charCodeAt(0));

  const data = JSON.parse(new TextDecoder().decode(bytes));

  if (typeof data?.email !== 'string' || !data.email.trim()) {
    throw new Error('Google account email is unavailable.');
  }

  return data.email.trim().toLowerCase();
}
