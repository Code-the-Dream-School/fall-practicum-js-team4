import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import {
  API,
  errorResponse,
  server,
  signedIn,
  testPassword,
  testUser,
} from '../test/server';
import {
  getCurrentUser,
  login,
  logout,
  loginWithGoogle,
  linkGoogle,
} from './authApi';

describe('authApi', () => {
  it('login returns the user', async () => {
    await expect(
      login({
        email: testUser.email,
        password: testPassword,
        rememberMe: true,
      }),
    ).resolves.toEqual(testUser);
  });

  it('getCurrentUser returns the signed-in user', async () => {
    signedIn();
    await expect(getCurrentUser()).resolves.toEqual(testUser);
  });

  it('logout succeeds', async () => {
    await expect(logout()).resolves.toBeNull();
  });

  it('Google login sends the credential and rememberMe and returns the user', async () => {
    let body: unknown;

    server.use(
      http.post(`${API}/api/auth/google`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json({
          success: true,
          data: { user: testUser },
        });
      }),
    );

    const input = {
      credential: 'test-google-credential',
      rememberMe: false,
    };

    await expect(loginWithGoogle(input)).resolves.toEqual(testUser);
    expect(body).toEqual(input);
  });

  it('Google login preserves the account-not-linked error', async () => {
    server.use(
      http.post(`${API}/api/auth/google`, () =>
        errorResponse(409, 'GOOGLE_ACCOUNT_NOT_LINKED'),
      ),
    );

    await expect(
      loginWithGoogle({
        credential: 'test-google-credential',
        rememberMe: true,
      }),
    ).rejects.toMatchObject({
      status: 409,
      code: 'GOOGLE_ACCOUNT_NOT_LINKED',
    });
  });

  it('Google linking sends the credential and password and returns the user', async () => {
    let body: unknown;

    server.use(
      http.post(`${API}/api/auth/google/link`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json({
          success: true,
          data: { user: testUser },
        });
      }),
    );

    const input = {
      credential: 'test-google-credential',
      password: testPassword,
    };

    await expect(linkGoogle(input)).resolves.toEqual(testUser);
    expect(body).toEqual(input);
  });

  it('Google linking preserves an unauthenticated error', async () => {
    server.use(
      http.post(`${API}/api/auth/google/link`, () =>
        errorResponse(401, 'UNAUTHENTICATED'),
      ),
    );

    await expect(
      linkGoogle({
        credential: 'test-google-credential',
        password: testPassword,
      }),
    ).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHENTICATED',
    });
  });
  it.each([
    ['login', '/api/auth/login', 'post'],
    ['getCurrentUser', '/api/auth/me', 'get'],
  ] as const)(
    '%s rejects a success response without a user',
    async (name, path, method) => {
      server.use(
        http[method](`${API}${path}`, () =>
          HttpResponse.json({ success: true, data: {} }),
        ),
      );
      const call =
        name === 'login'
          ? login({ email: 'a@b.co', password: 'x', rememberMe: true })
          : getCurrentUser();

      await expect(call).rejects.toMatchObject({ code: 'INTERNAL_ERROR' });
    },
  );
});
