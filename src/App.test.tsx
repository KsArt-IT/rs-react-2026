import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing skeleton', () => {
  it('redirects / to the characters list', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
  });

  it('renders details beside the list for /characters/:id', () => {
    renderAt('/characters/3?page=2');
    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Character details' })).toBeInTheDocument();
  });

  it('renders About', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('renders 404 for an unknown path', () => {
    renderAt('/nope');
    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
  });
});
