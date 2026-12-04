import { ApiError, apiRequest } from './api';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
  // false: signed out when the browser closes
  rememberMe: boolean;
}

export interface GoogleLoginInput {
  credential: string;
  rememberMe: boolean;
}

export interface LinkGoogleInput {
  credential: string;
  password: string;
}

// A "success" without a user would leave the app signed in as nobody
const userFrom = (data: { user?: User } | null) => {
  if (!data?.user) {
    throw new ApiError(
      500,
      'INTERNAL_ERROR',
      'Unexpected response from the server.',
    );
  }
  return data.user;
};

//registration API
export const register = async (input: RegisterInput) =>
  userFrom(
    await apiRequest<{ user?: User }>('/api/auth/register', {
      method: 'POST',
      body: input,
    }),
  );

export const login = async (input: LoginInput) =>
  userFrom(
    await apiRequest<{ user?: User }>('/api/auth/login', {
      method: 'POST',
      body: input,
    }),
  );

export const loginWithGoogle = async (input: GoogleLoginInput) =>
  userFrom(
    await apiRequest<{ user?: User }>('/api/auth/google', {
      method: 'POST',
      body: input,
    }),
  );

export const linkGoogle = async (input: LinkGoogleInput) =>
  userFrom(
    await apiRequest<{ user?: User }>('/api/auth/google/link', {
      method: 'POST',
      body: input,
    }),
  );

export const getCurrentUser = async () =>
  userFrom(await apiRequest<{ user?: User }>('/api/auth/me'));

export const logout = () =>
  apiRequest<null>('/api/auth/logout', { method: 'POST' });
