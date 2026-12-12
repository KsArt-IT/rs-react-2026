import type { ComponentProps } from 'react';
import { classNames } from '../../utils/classNames';
import styles from './Button.module.css';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  iconOnly?: boolean;
}

export function Button({
  type = 'button',
  variant = 'secondary',
  iconOnly = false,
  className,
  ...props
}: ButtonProps) {
  const classes = classNames(
    styles.button,
    styles[variant],
    iconOnly && styles.iconOnly,
    className,
  );
  return <button type={type} className={classes} {...props} />;
}
