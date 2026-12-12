import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { UNKNOWN_ERROR } from './constants/messages';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App', () => {
  it('catches the test crash in the outer boundary and brings the page back with "Try again"', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Test: simulate a crash' }));

    expect(screen.getByRole('alert')).toHaveTextContent(UNKNOWN_ERROR);
    expect(screen.queryByRole('heading', { name: 'Weather Dashboard' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Test: simulate a crash' })).toBeInTheDocument();
  });
});
