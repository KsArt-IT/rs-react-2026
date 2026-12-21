import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { DEFAULT_PAGE } from '../../constants/page';
import type { ErrorAction, ErrorView } from '../../types/error';
import { withPage } from '../../utils/withPage';

interface ErrorMessageProps {
  view: ErrorView;
  retry: () => void;
}

interface ActionProps {
  action: ErrorAction;
  retry: () => void;
  firstPageSearch: string;
}

function renderAction({ action, retry, firstPageSearch }: ActionProps): ReactNode {
  switch (action) {
    case 'retry':
      return (
        <button type="button" onClick={retry}>
          Retry
        </button>
      );
    case 'first-page':
      return (
        <Link to={{ pathname: '/characters', search: firstPageSearch }}>Go to the first page</Link>
      );
    case 'none':
      return null;
    default:
      return action satisfies never;
  }
}

export function ErrorMessage({ view, retry }: ErrorMessageProps) {
  const { message, action } = view;
  const [searchParams] = useSearchParams();
  const firstPageSearch = withPage(searchParams, DEFAULT_PAGE).toString();

  return (
    <div role="alert">
      <p>{message}</p>
      {renderAction({ action, retry, firstPageSearch })}
    </div>
  );
}
