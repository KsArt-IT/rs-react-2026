import { useTheme } from '../../theme/ThemeContext';
import styles from './ThemeToggle.module.css';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <input
      type="checkbox"
      aria-label="Dark theme"
      className={styles.switch}
      checked={theme === 'dark'}
      onChange={toggleTheme}
    />
  );
}
