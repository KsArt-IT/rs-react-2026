import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { ApiErrorKind } from '../../types/api';
import type { ErrorAction } from '../../types/error';
import { describeError } from '../../utils/describeError';
import { withPage } from '../../utils/withPage';

interface ErrorMessageProps {
  kind: ApiErrorKind;
  page: number;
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

export function ErrorMessage({ kind, page, retry }: ErrorMessageProps) {
  const { message, action } = describeError(kind, page);
  const [searchParams] = useSearchParams();
  const firstPageSearch = withPage(searchParams, 1).toString();

  return (
    <div role="alert">
      <p>{message}</p>
      {renderAction({ action, retry, firstPageSearch })}
    </div>
  );
}
