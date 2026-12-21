import { NavLink } from 'react-router';
import { CHARACTERS_FIRST_PAGE } from '../../constants/page';

export function Header() {
  return (
    <header>
      <nav>
        <NavLink to={CHARACTERS_FIRST_PAGE}>Characters</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
    </header>
  );
}
