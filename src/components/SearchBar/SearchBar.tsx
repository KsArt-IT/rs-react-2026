import type { SubmitEvent } from 'react';
import { useState } from 'react';
import { UNIT_LABEL } from '../../constants/units';
import type { Units } from '../../types/weather';
import { UNITS } from '../../types/weather';
import { Button } from '../Button/Button';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSearch: (query: string, units: Units) => void;
  isSearching: boolean;
}

interface UnitsSelectProps {
  value: Units;
  onChange: (units: Units) => void;
}

function UnitsSelect({ value, onChange }: UnitsSelectProps) {
  return (
    <label className={styles.field}>
      Units
      <select
        className={styles.control}
        value={value}
        onChange={(event) => {
          const selected = UNITS.find((unit) => unit === event.target.value);
          if (selected !== undefined) {
            onChange(selected);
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
  );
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
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={`${styles.field} ${styles.cityField}`}>
          City
          <input
            className={styles.control}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. Berlin"
          />
        </label>
        <UnitsSelect value={units} onChange={setUnits} />
        <Button type="submit" variant="primary" disabled={isSearching || trimmedQuery === ''}>
          Search
        </Button>
      </form>
    </search>
  );
}
