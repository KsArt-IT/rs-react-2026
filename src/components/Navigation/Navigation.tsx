import { NavLink } from 'react-router';
import styles from './Navigation.module.css';

export function Navigation() {
  return (
    <nav aria-label="Main" className={styles.navigation}>
      <NavLink to="/">Products</NavLink>
      <NavLink to="/cart">Cart</NavLink>
    </nav>
  );
}
