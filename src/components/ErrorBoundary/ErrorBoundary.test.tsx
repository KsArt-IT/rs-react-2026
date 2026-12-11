import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { MockInstance } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

const FALLBACK = 'Something went wrong.';
const renderError = new Error('Render failed');

let shouldThrow: boolean;

function Thrower() {
  if (shouldThrow) {
    throw renderError;
  }
  return <p>Child content</p>;
}

let consoleError: MockInstance<typeof console.error>;

beforeEach(() => {
  shouldThrow = true;
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('shows the fallback text as an alert when a child throws while rendering', () => {
    render(
      <ErrorBoundary message={FALLBACK}>
        <Thrower />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(FALLBACK);
  });

  it('logs the error with the component stack that shows where it failed', () => {
    render(
      <ErrorBoundary message={FALLBACK}>
        <Thrower />
      </ErrorBoundary>,
    );

    expect(consoleError).toHaveBeenCalledWith(renderError, expect.stringContaining('Thrower'));
  });

  it('renders the children again after "Try again" once the cause is gone', async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary message={FALLBACK}>
        <Thrower />
      </ErrorBoundary>,
    );

    shouldThrow = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('Child content')).toBeInTheDocument();
  });
});
