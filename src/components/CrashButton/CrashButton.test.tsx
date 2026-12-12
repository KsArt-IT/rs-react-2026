import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from '../ErrorBoundary/ErrorBoundary';
import { CrashButton } from './CrashButton';

const FALLBACK = 'Something went wrong.';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('CrashButton', () => {
  it('is replaced by the fallback of the surrounding boundary when clicked', async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary message={FALLBACK}>
        <CrashButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Test: simulate a crash' }));

    expect(screen.getByRole('alert')).toHaveTextContent(FALLBACK);
    expect(
      screen.queryByRole('button', { name: 'Test: simulate a crash' }),
    ).not.toBeInTheDocument();
  });
});
