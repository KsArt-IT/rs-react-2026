import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { UNKNOWN_ERROR } from './constants/messages';
import { WeatherPage } from './pages/WeatherPage/WeatherPage';

export function App() {
  return (
    <ErrorBoundary message={UNKNOWN_ERROR}>
      <WeatherPage />
    </ErrorBoundary>
  );
}
