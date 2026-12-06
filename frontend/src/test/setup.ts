import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { server } from './server';

// Disable Google authentication by default in tests
// Google-specific tests can explicitly enable it when needed
vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');

beforeEach(() => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');
});

// Any request without a handler fails the test instead of hitting the network
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  server.events.removeAllListeners();
});
afterAll(() => server.close());
