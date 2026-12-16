import { Outlet } from 'react-router';

export function CharactersPage() {
  return (
    <div>
      <section>
        <h2>Characters</h2>
      </section>
      <Outlet />
    </div>
  );
}
