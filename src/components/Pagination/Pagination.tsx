import { Link, useSearchParams } from 'react-router';
import { DEFAULT_PAGE } from '../../constants/page';
import { withPage } from '../../utils/withPage';

interface PaginationProps {
  page: number;
  totalPages: number;
}

interface StepProps {
  label: string;
  target: number | null;
  searchParams: URLSearchParams;
}

function Step({ label, target, searchParams }: StepProps) {
  if (target === null) {
    return <span aria-disabled="true">{label}</span>;
  }
  return (
    <Link to={{ pathname: '/characters', search: withPage(searchParams, target).toString() }}>
      {label}
    </Link>
  );
}

export function Pagination({ page, totalPages }: PaginationProps) {
  const [searchParams] = useSearchParams();

  return (
    <nav aria-label="Pagination">
      <Step
        label="Previous"
        target={page > DEFAULT_PAGE ? page - 1 : null}
        searchParams={searchParams}
      />
      <span>
        Page {page} of {totalPages}
      </span>
      <Step label="Next" target={page < totalPages ? page + 1 : null} searchParams={searchParams} />
    </nav>
  );
}
