import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { Button } from './Button';

function renderInForm(button: ReactNode) {
  const onSubmit = vi.fn();
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {button}
    </form>,
  );
  return onSubmit;
}

describe('Button', () => {
  it('does not submit the surrounding form by default', async () => {
    const user = userEvent.setup();
    const onSubmit = renderInForm(<Button>Save</Button>);

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the surrounding form when type="submit"', async () => {
    const user = userEvent.setup();
    const onSubmit = renderInForm(<Button type="submit">Search</Button>);

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('passes the click handler and disabled state to the button', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Refetch</Button>);

    await user.click(screen.getByRole('button', { name: 'Refetch' }));
    rerender(
      <Button onClick={onClick} disabled>
        Refetch
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Refetch' }));

    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Refetch' })).toBeDisabled();
  });
});

function classesOf(name: string): string[] {
  return [...screen.getByRole('button', { name }).classList];
}

describe('Button: classes', () => {
  it('adds an outer className without replacing its own classes', () => {
    render(
      <>
        <Button>Plain</Button>
        <Button className="toolbar-item">Placed</Button>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Placed' })).toHaveClass(
      [...classesOf('Plain'), 'toolbar-item'].join(' '),
      { exact: true },
    );
  });
});

describe('Button: looks', () => {
  it('uses the secondary look by default', () => {
    render(
      <>
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
      </>,
    );

    expect(classesOf('Default')).toStrictEqual(classesOf('Secondary'));
  });

  it('looks different when it holds only an icon', () => {
    render(
      <>
        <Button aria-label="Text">Text</Button>
        <Button iconOnly aria-label="Icon">
          <svg aria-hidden="true" />
        </Button>
      </>,
    );

    expect(classesOf('Icon')).not.toStrictEqual(classesOf('Text'));
  });

  it('looks different for each variant', () => {
    render(
      <>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="danger">Danger</Button>
      </>,
    );

    const looks = new Set(
      ['Primary', 'Secondary', 'Danger'].map((name) => classesOf(name).join(' ')),
    );
    expect(looks.size).toBe(3);
  });
});
