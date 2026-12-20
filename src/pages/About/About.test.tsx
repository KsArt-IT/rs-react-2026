import { render, screen } from '@testing-library/react';
import { About } from './About';

describe('About', () => {
  it('has a heading and the sections about the author and the course', () => {
    render(<About />);

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Author' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Course' })).toBeInTheDocument();
  });

  it.each([
    ['KsArT-IT on GitHub', 'https://github.com/KsArT-IT'],
    ['RS School React course', 'https://rs.school/courses/reactjs'],
  ])('links "%s" to %s and opens it in a new tab', (name, href) => {
    render(<About />);

    const link = screen.getByRole('link', { name });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noreferrer'));
  });
});
