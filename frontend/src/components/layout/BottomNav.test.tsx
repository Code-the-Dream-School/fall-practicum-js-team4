import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { BottomNav } from './BottomNav';

describe('BottomNav', () => {
  it('links to the main sections and has the File New Report button', () => {
    render(
      <MemoryRouter>
        <BottomNav />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('navigation', { name: /mobile navigation/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /home/i })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByRole('link', { name: /lost/i })).toHaveAttribute(
      'href',
      '/lost-pets',
    );
    expect(screen.getByRole('link', { name: /found/i })).toHaveAttribute(
      'href',
      '/found-pets',
    );
    expect(screen.getByRole('link', { name: /profile/i })).toHaveAttribute(
      'href',
      '/profile',
    );

    expect(screen.getByRole('link', { name: /reunited/i })).toHaveAttribute(
      'href',
      '/reunited-pets',
    );

    expect(screen.getByRole('link', { name: /analytics/i })).toHaveAttribute(
      'href',
      '/analytics',
    );

    expect(
      screen.getByRole('button', { name: /file new report/i }),
    ).toHaveAttribute('aria-haspopup', 'menu');
  });
});
