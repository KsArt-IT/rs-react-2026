import { NavLink } from 'react-router';

export function Header() {
  return (
    <header>
      <nav>
        <NavLink to="/characters?page=1">Characters</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
    </header>
  );
}
