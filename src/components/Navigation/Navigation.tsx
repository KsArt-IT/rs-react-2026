import { NavLink } from 'react-router';

export function Navigation() {
  return (
    <nav aria-label="Main">
      <NavLink to="/">Products</NavLink>
      <NavLink to="/cart">Cart</NavLink>
    </nav>
  );
}
