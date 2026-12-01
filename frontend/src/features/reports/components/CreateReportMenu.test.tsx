import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { CreateReportMenu } from './CreateReportMenu';

function CurrentLocation() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
}

const renderMenu = (variant?: 'navbar' | 'fab') => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/']}>
      <CreateReportMenu variant={variant} />
      <p>Outside</p>
      <Routes>
        <Route path="*" element={<CurrentLocation />} />
      </Routes>
    </MemoryRouter>,
  );
  return { user };
};

const trigger = () => screen.getByRole('button', { name: /file new report/i });

describe('CreateReportMenu', () => {
  it('is closed by default', () => {
    renderMenu();
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens a menu with Lost pet and Found pet links', async () => {
    const { user } = renderMenu();
    await user.click(trigger());

    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /lost pet/i })).toHaveAttribute(
      'href',
      '/report-pet?type=lost',
    );
    expect(
      screen.getByRole('menuitem', { name: /found pet/i }),
    ).toHaveAttribute('href', '/report-pet?type=found');
  });

  it('opens the report form with the chosen type and closes', async () => {
    const { user } = renderMenu();
    await user.click(trigger());
    await user.click(screen.getByRole('menuitem', { name: /found pet/i }));

    expect(screen.getByTestId('location')).toHaveTextContent(
      '/report-pet?type=found',
    );
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('moves focus with the arrow keys and wraps around', async () => {
    const { user } = renderMenu();
    await user.click(trigger());
    const lost = screen.getByRole('menuitem', { name: /lost pet/i });
    const found = screen.getByRole('menuitem', { name: /found pet/i });

    expect(lost).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(found).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(lost).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(found).toHaveFocus();
  });

  it('opens from the keyboard and closes on Escape', async () => {
    const { user } = renderMenu();
    trigger().focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menu')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('closes on a click outside', async () => {
    const { user } = renderMenu();
    await user.click(trigger());
    await user.click(screen.getByText('Outside'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('gives the round mobile button an accessible name', () => {
    renderMenu('fab');
    expect(trigger()).not.toHaveTextContent(/file new report/i);
  });
});
