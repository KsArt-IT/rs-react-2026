import type { SubmitEvent } from 'react';
import { useState } from 'react';
import { UNIT_LABEL } from '../../constants/units';
import type { Units } from '../../types/weather';
import { UNITS } from '../../types/weather';
import { Button } from '../Button/Button';

interface SearchBarProps {
  onSearch: (query: string, units: Units) => void;
  isSearching: boolean;
}

export function SearchBar({ onSearch, isSearching }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const trimmedQuery = query.trim();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(trimmedQuery, units);
  }

  return (
    <search>
      <form onSubmit={handleSubmit}>
        <label>
          City
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. Berlin"
          />
        </label>
        <label>
          Units
          <select
            value={units}
            onChange={(event) => {
              const selected = UNITS.find((unit) => unit === event.target.value);
              if (selected !== undefined) {
                setUnits(selected);
              }
            }}
          >
            {UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {UNIT_LABEL[unit]}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" disabled={isSearching || trimmedQuery === ''}>
          Search
        </Button>
      </form>
    </search>
  );
}
