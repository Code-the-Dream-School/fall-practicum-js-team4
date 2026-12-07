import type { CSSProperties } from 'react';

export const colors = {
  bg: 'var(--color-background)',
  surface: 'var(--color-surface)',
  border: 'var(--color-surface-high)',
  text: 'var(--color-on-surface)',
  textMuted: 'var(--color-on-surface-variant)',
  lost: 'var(--color-primary)',
  found: 'var(--color-secondary)',
  success: 'var(--color-success)',
  // Error states: "wait / temporary" and "failed"
  warning: '#f59e0b',
  danger: 'var(--color-error)',
} as const;

export const layout = {
  contentWidth: 1280,
  navbarHeight: 64,
  bottomNavHeight: 64,
  radius: 8,
} as const;

const buttonBase: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '8px 14px',
  borderRadius: layout.radius,
  fontSize: 14,
  fontWeight: 600,
  fontFamily: 'inherit',
  whiteSpace: 'nowrap',
  textDecoration: 'none',
  cursor: 'pointer',
};

export const buttonStyles = {
  lost: {
    ...buttonBase,
    border: '1px solid transparent',
    backgroundColor: colors.lost,
    color: 'var(--color-on-primary)',
  },
  found: {
    ...buttonBase,
    border: '1px solid transparent',
    backgroundColor: colors.found,
    color: 'var(--color-on-secondary)',
  },
  outline: {
    ...buttonBase,
    border: `1px solid ${colors.border}`,
    backgroundColor: 'transparent',
    color: colors.text,
  },
} satisfies Record<string, CSSProperties>;

export const textStyles = {
  pageTitle: { margin: 0, fontSize: 24, fontWeight: 600 },
  pageSubtitle: { margin: '4px 0 0', color: colors.textMuted },
  link: { color: colors.found, textDecoration: 'none' },
} satisfies Record<string, CSSProperties>;
