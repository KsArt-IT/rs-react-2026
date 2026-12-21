import { useState, type SubmitEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { DEFAULT_PAGE } from '../../constants/page';
import { parseSearch } from '../../utils/parseSearch';
import { withPage } from '../../utils/withPage';
import { withSearch } from '../../utils/withSearch';

interface SearchFormProps {
  search: string;
}

export function SearchForm({ search }: SearchFormProps) {
  const [draft, setDraft] = useState(search);
  const [prevSearch, setPrevSearch] = useState(search);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  if (search !== prevSearch) {
    setPrevSearch(search);
    setDraft(search);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = parseSearch(draft);
    setDraft(next);
    if (next === search) {
      return;
    }
    const params = withPage(withSearch(searchParams, next), DEFAULT_PAGE);
    navigate({ pathname: '/characters', search: params.toString() });
  }

  return (
    <search>
      <form onSubmit={handleSubmit}>
        <label>
          Search by name
          <input
            type="search"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
            }}
          />
        </label>
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
