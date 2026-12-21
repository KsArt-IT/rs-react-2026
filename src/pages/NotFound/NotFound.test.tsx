import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { NotFound } from './NotFound';

describe('NotFound', () => {
  it('says that the page does not exist and links back to the first page of the list', () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    expect(screen.getByText('This page does not exist.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the characters' })).toHaveAttribute(
      'href',
      '/characters?page=1',
    );
  });
});
