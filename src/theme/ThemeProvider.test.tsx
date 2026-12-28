import { render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '../components/ThemeToggle/ThemeToggle';
import { useTheme } from './ThemeContext';
import { ThemeProvider } from './ThemeProvider';

const STORAGE_KEY = 'rs-mini-shop-theme';

const stubSystemTheme = (systemTheme: 'light' | 'dark') => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === `(prefers-color-scheme: ${systemTheme})`,
  }));
};

const renderToggle = () => {
  render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  );
  return screen.getByRole('checkbox', { name: 'Dark theme' });
};

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  stubSystemTheme('light');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ThemeProvider initial theme', () => {
  it.each(['light', 'dark'] as const)('follows the %s system theme', (systemTheme) => {
    stubSystemTheme(systemTheme);
    renderToggle();

    expect(document.documentElement).toHaveAttribute('data-theme', systemTheme);
  });

  it.each([
    ['light', 'dark'],
    ['dark', 'light'],
  ] as const)('prefers the saved %s theme over the %s system theme', (saved, systemTheme) => {
    localStorage.setItem(STORAGE_KEY, saved);
    stubSystemTheme(systemTheme);
    renderToggle();

    expect(document.documentElement).toHaveAttribute('data-theme', saved);
  });

  it('follows the system theme when the saved value is unknown', () => {
    localStorage.setItem(STORAGE_KEY, 'blue');
    stubSystemTheme('dark');
    renderToggle();

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('does not save the theme before the user chooses one', () => {
    renderToggle();

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe('ThemeProvider toggling', () => {
  it('switches the theme on every click', async () => {
    const user = userEvent.setup();
    const toggle = renderToggle();
    expect(toggle).not.toBeChecked();

    await user.click(toggle);
    expect(toggle).toBeChecked();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');

    await user.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('saves the chosen theme', async () => {
    const user = userEvent.setup();
    const toggle = renderToggle();

    await user.click(toggle);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');

    await user.click(toggle);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
  });
});

describe('useTheme', () => {
  it('throws a clear error outside ThemeProvider', () => {
    vi.spyOn(console, 'error').mockReturnValue();

    expect(() => renderHook(useTheme)).toThrow('useTheme must be used inside ThemeProvider');
  });
});
