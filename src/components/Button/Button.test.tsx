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
