import { Link } from 'react-router';
import { CHARACTERS_FIRST_PAGE } from '../../constants/page';

export function NotFound() {
  return (
    <section>
      <h2>404</h2>
      <p>This page does not exist.</p>
      <Link to={CHARACTERS_FIRST_PAGE}>Back to the characters</Link>
    </section>
  );
}
