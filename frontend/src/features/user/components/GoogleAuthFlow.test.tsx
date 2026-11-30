import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../../test/renderApp';
import {
  API,
  errorResponse,
  server,
  testPassword,
  testUser,
} from '../../../test/server';
import { GoogleAuthFlow } from './GoogleAuthFlow';

const credential = `header.${btoa(
  JSON.stringify({ email: testUser.email }),
)}.signature`;

vi.mock('./GoogleSignInButton', () => ({
  GoogleSignInButton: ({
    onCredential,
  }: {
    onCredential: (credential: string) => void;
  }) => (
    <button onClick={() => onCredential(credential)}>
      Continue with Google
    </button>
  ),
}));

function setup() {
  const user = userEvent.setup();
  const onAuthenticated = vi.fn();
  const onActiveChange = vi.fn();

  render(
    <GoogleAuthFlow
      rememberMe={true}
      disabled={false}
      onAuthenticated={onAuthenticated}
      onActiveChange={onActiveChange}
    />,
  );

  return { user, onAuthenticated, onActiveChange };
}

describe('GoogleAuthFlow', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-client-id');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('authenticates a user through Google', async () => {
    server.use(
      http.post(`${API}/api/auth/google`, () =>
        HttpResponse.json({
          success: true,
          data: { user: testUser },
        }),
      ),
    );

    const { user, onAuthenticated } = setup();

    await user.click(
      screen.getByRole('button', { name: 'Continue with Google' }),
    );

    await waitFor(() =>
      expect(onAuthenticated).toHaveBeenCalledWith(
        testUser,
        `Welcome, ${testUser.name}! Redirecting...`,
        'success',
      ),
    );
  });

  it('connects Google to an existing password account', async () => {
    const requests: { endpoint: string; body: unknown }[] = [];

    server.use(
      http.post(`${API}/api/auth/google`, async ({ request }) => {
        requests.push({
          endpoint: 'google',
          body: await request.json(),
        });

        return errorResponse(409, 'GOOGLE_ACCOUNT_NOT_LINKED');
      }),
      http.post(`${API}/api/auth/login`, async ({ request }) => {
        requests.push({
          endpoint: 'login',
          body: await request.json(),
        });

        return HttpResponse.json({
          success: true,
          data: { user: testUser },
        });
      }),

      http.post(`${API}/api/auth/google/link`, async ({ request }) => {
        requests.push({
          endpoint: 'google/link',
          body: await request.json(),
        });

        return HttpResponse.json({
          success: true,
          data: { user: testUser },
        });
      }),
    );

    const { user, onAuthenticated } = setup();

    await user.click(
      screen.getByRole('button', { name: 'Continue with Google' }),
    );

    await user.type(await screen.findByLabelText('Password'), testPassword);

    await user.click(screen.getByRole('button', { name: 'Connect Google' }));

    await waitFor(() =>
      expect(onAuthenticated).toHaveBeenCalledWith(
        testUser,
        'Google connected. You can sign in with either method now.',
        'success',
      ),
    );

    expect(requests).toEqual([
      {
        endpoint: 'google',
        body: { credential, rememberMe: true },
      },
      {
        endpoint: 'login',
        body: {
          email: testUser.email,
          password: testPassword,
          rememberMe: true,
        },
      },
      {
        endpoint: 'google/link',
        body: { credential, password: testPassword },
      },
    ]);
  });

  it('does not link Google when the password is incorrect', async () => {
    const linkAttempt = vi.fn();

    server.use(
      http.post(`${API}/api/auth/google`, () =>
        errorResponse(409, 'GOOGLE_ACCOUNT_NOT_LINKED'),
      ),
      http.post(`${API}/api/auth/google/link`, () => {
        linkAttempt();

        return HttpResponse.json({
          success: true,
          data: { user: testUser },
        });
      }),
    );

    const { user, onAuthenticated, onActiveChange } = setup();

    await user.click(
      screen.getByRole('button', { name: 'Continue with Google' }),
    );

    const passwordInput = await screen.findByLabelText('Password');

    await user.type(passwordInput, 'wrong-password');

    await user.click(screen.getByRole('button', { name: 'Connect Google' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Password is incorrect.',
    );

    expect(linkAttempt).not.toHaveBeenCalled();
    expect(onAuthenticated).not.toHaveBeenCalled();
    expect(passwordInput).toHaveValue('');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      screen.getByRole('button', { name: 'Continue with Google' }),
    ).toBeInTheDocument();

    expect(onActiveChange).toHaveBeenLastCalledWith(false);
  });

  it('reports a linking failure after successful password login', async () => {
    server.use(
      http.post(`${API}/api/auth/google`, () =>
        errorResponse(409, 'GOOGLE_ACCOUNT_NOT_LINKED'),
      ),
      http.post(`${API}/api/auth/google/link`, () =>
        errorResponse(503, 'GOOGLE_UNAVAILABLE'),
      ),
    );

    const { user, onAuthenticated } = setup();

    await user.click(
      screen.getByRole('button', { name: 'Continue with Google' }),
    );

    await user.type(await screen.findByLabelText('Password'), testPassword);

    await user.click(screen.getByRole('button', { name: 'Connect Google' }));

    await waitFor(() =>
      expect(onAuthenticated).toHaveBeenCalledWith(
        testUser,
        'Signed in, but Google connection could not be confirmed. Please try again.',
        'error',
      ),
    );
  });

  it('does not authenticate the user when linking reports an invalid session', async () => {
    server.use(
      http.post(`${API}/api/auth/google`, () =>
        errorResponse(409, 'GOOGLE_ACCOUNT_NOT_LINKED'),
      ),
      http.post(`${API}/api/auth/google/link`, () =>
        errorResponse(401, 'UNAUTHENTICATED'),
      ),
    );

    const { user, onAuthenticated, onActiveChange } = setup();

    await user.click(
      screen.getByRole('button', { name: 'Continue with Google' }),
    );

    await user.type(await screen.findByLabelText('Password'), testPassword);

    await user.click(screen.getByRole('button', { name: 'Connect Google' }));

    await waitFor(() => expect(onActiveChange).toHaveBeenLastCalledWith(false));

    expect(onAuthenticated).not.toHaveBeenCalled();

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Your session is invalid. Please sign in again.',
    );
  });

  it('returns to the protected page after Google sign-in', async () => {
    let requestBody: unknown;

    server.use(
      http.post(`${API}/api/auth/google`, async ({ request }) => {
        requestBody = await request.json();

        return HttpResponse.json({
          success: true,
          data: { user: testUser },
        });
      }),
    );

    const { user } = renderApp('/report-pet');

    await user.click(
      await screen.findByRole('checkbox', {
        name: /remember this terminal/i,
      }),
    );

    await user.click(
      screen.getByRole('button', { name: 'Continue with Google' }),
    );

    expect(
      await screen.findByRole(
        'heading',
        { name: /report a pet/i },
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();

    expect(requestBody).toEqual({
      credential,
      rememberMe: false,
    });
  });

  it('opens the profile after creating an account through Google', async () => {
    let requestBody: unknown;

    server.use(
      http.post(`${API}/api/auth/google`, async ({ request }) => {
        requestBody = await request.json();

        return HttpResponse.json(
          { success: true, data: { user: testUser } },
          { status: 201 },
        );
      }),
    );

    const { user } = renderApp('/register');

    await user.click(
      await screen.findByRole('button', {
        name: 'Continue with Google',
      }),
    );

    expect(
      await screen.findByRole(
        'heading',
        { name: `${testUser.name}'s profile` },
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();

    expect(requestBody).toEqual({
      credential,
      rememberMe: true,
    });
  });
});
