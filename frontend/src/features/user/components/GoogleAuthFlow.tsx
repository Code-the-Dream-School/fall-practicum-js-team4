import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { GoogleSignInButton } from './GoogleSignInButton';
import { getGoogleClientId, getGoogleEmail } from '../googleAuth';
import { ApiError } from '../../../services/api';
import { login, loginWithGoogle, linkGoogle } from '../../../services/authApi';
import type { User } from '../../../services/authApi';
import './GoogleAuthFlow.css';

interface GoogleAuthFlowProps {
  rememberMe: boolean;
  disabled: boolean;
  onActiveChange: (active: boolean) => void;
  onLinkingChange?: (linking: boolean) => void;
  onAuthenticated: (
    user: User,
    message: string,
    type: 'success' | 'error',
  ) => void;
}

interface PendingGoogleAccount {
  credential: string;
  email: string;
}

function describeGoogleError(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'INVALID_CREDENTIALS':
        return 'Password is incorrect.';
      case 'GOOGLE_TOKEN_EXPIRED':
        return 'Google sign-in expired. Please try again.';
      case 'TOO_MANY_REQUESTS':
        return 'Too many attempts. Please try again later.';
      case 'NETWORK_ERROR':
      case 'GOOGLE_UNAVAILABLE':
      case 'GOOGLE_EMAIL_NOT_VERIFIED':
        return error.message;
    }
  }

  return 'Unable to continue with Google. Please try again.';
}

export function GoogleAuthFlow({
  rememberMe,
  disabled,
  onActiveChange,
  onLinkingChange,
  onAuthenticated,
}: GoogleAuthFlowProps) {
  const [pendingAccount, setPendingAccount] =
    useState<PendingGoogleAccount | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (pendingAccount && !busy && !disabled) {
      passwordRef.current?.focus();
    }
  }, [pendingAccount, busy, disabled]);

  const handleCredential = async (credential: string) => {
    if (disabled || inFlight.current || pendingAccount) return;

    inFlight.current = true;
    setBusy(true);
    setError('');
    onActiveChange(true);

    let awaitingPassword = false;

    try {
      const user = await loginWithGoogle({
        credential,
        rememberMe,
      });

      onAuthenticated(user, `Welcome, ${user.name}! Redirecting...`, 'success');
    } catch (err) {
      if (
        err instanceof ApiError &&
        err.status === 409 &&
        err.code === 'GOOGLE_ACCOUNT_NOT_LINKED'
      ) {
        try {
          const email = getGoogleEmail(credential);
          setPendingAccount({ credential, email });
          onLinkingChange?.(true);
          awaitingPassword = true;
        } catch {
          setError(
            'Unable to read your Google account email. Please try again.',
          );
        }
      } else {
        setError(describeGoogleError(err));
      }
    } finally {
      inFlight.current = false;
      setBusy(false);

      if (!awaitingPassword) {
        onActiveChange(false);
      }
    }
  };

  const handleLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (disabled || inFlight.current || !pendingAccount || !password) return;

    inFlight.current = true;
    setBusy(true);
    setError('');

    let signedInUser: User | null = null;

    try {
      signedInUser = await login({
        email: pendingAccount.email,
        password,
        rememberMe,
      });

      const user = await linkGoogle({
        credential: pendingAccount.credential,
        password,
      });

      onAuthenticated(
        user,
        'Google connected. You can now sign in with Google or your PawRadar password.',
        'success',
      );
    } catch (err) {
      if (err instanceof ApiError && err.code === 'UNAUTHENTICATED') {
        setError('Your session is invalid. Please sign in again.');
      } else if (signedInUser) {
        onAuthenticated(
          signedInUser,
          'Signed in, but Google connection could not be confirmed. Please try again.',
          'error',
        );
      } else {
        setError(describeGoogleError(err));
      }
    } finally {
      setPassword('');
      inFlight.current = false;
      setBusy(false);

      if (signedInUser) {
        setPendingAccount(null);
        onLinkingChange?.(false);
        onActiveChange(false);
      }
    }
  };

  const handleCancel = () => {
    if (inFlight.current) return;

    setPendingAccount(null);
    setPassword('');
    setError('');
    onLinkingChange?.(false);
    onActiveChange(false);
  };

  if (!getGoogleClientId()) return null;

  return (
    <div className="google-auth">
      {error && <p role="alert">{error}</p>}

      {pendingAccount ? (
        <form onSubmit={handleLink}>
          <p>
            An account with this email already exists. Enter your PawRadar
            password to connect Google.
          </p>

          <p>{pendingAccount.email}</p>

          <label>
            Password
            <input
              ref={passwordRef}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy || disabled}
              required
            />
          </label>

          <button type="submit" disabled={busy || disabled || !password}>
            {busy ? 'Connecting...' : 'Connect Google'}
          </button>

          <button type="button" onClick={handleCancel} disabled={busy}>
            Cancel
          </button>
        </form>
      ) : (
        !busy &&
        !disabled && (
          <>
            <div className="google-auth__divider" aria-hidden="true">
              <span>or</span>
            </div>
            <GoogleSignInButton
              onCredential={handleCredential}
              onError={() =>
                setError('Unable to sign in with Google. Please try again.')
              }
            />
          </>
        )
      )}

      {busy && !pendingAccount && (
        <p role="status">Signing in with Google...</p>
      )}
    </div>
  );
}
