import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/renderApp';
import { signedIn, testUser } from '../../test/server';

describe('Navbar', () => {
  it('shows nothing in the auth area while the session is loading', () => {
    renderApp('/');
    expect(
      screen.queryByRole('link', { name: /sign in/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /log out/i }),
    ).not.toBeInTheDocument();
  });

  it('shows Sign In and Register to a signed-out visitor', async () => {
    renderApp('/');
    expect(
      await screen.findByRole('link', { name: /sign in/i }),
    ).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /^register$/i })).toHaveAttribute(
      'href',
      '/register',
    );
    expect(
      screen.queryByRole('button', { name: /log out/i }),
    ).not.toBeInTheDocument();
  });

  it('shows the profile link and enabled Logout button to a signed-in user', async () => {
    signedIn();
    renderApp('/');
    expect(
      await screen.findByRole('link', { name: new RegExp(testUser.name, 'i') }),
    ).toHaveAttribute('href', '/profile');
    expect(screen.getByRole('button', { name: /log out/i })).toBeEnabled();
  });

  it('shows the main links and the File New Report menu on desktop', async () => {
    const { user } = renderApp('/');
    const nav = await screen.findByRole('navigation', {
      name: /main navigation/i,
    });
    expect(nav).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /file new report/i }));
    expect(screen.getByRole('menuitem', { name: /lost pet/i })).toHaveAttribute(
      'href',
      '/report-pet?type=lost',
    );
    expect(
      screen.getByRole('menuitem', { name: /found pet/i }),
    ).toHaveAttribute('href', '/report-pet?type=found');
  });
});
