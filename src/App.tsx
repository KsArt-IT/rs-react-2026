import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout/Layout';
import { CHARACTERS_FIRST_PAGE } from './constants/page';
import { About } from './pages/About/About';
import { CharacterDetails } from './pages/CharacterDetails/CharacterDetails';
import { CharactersPage } from './pages/CharactersPage/CharactersPage';
import { NotFound } from './pages/NotFound/NotFound';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to={CHARACTERS_FIRST_PAGE} replace />} />
        <Route path="characters" element={<CharactersPage />}>
          <Route path=":id" element={<CharacterDetails />} />
        </Route>
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
