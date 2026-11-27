import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/empty_state';
import { PageHead } from '../components/common/page_head';

export function NotFoundPage() {
  return (
    <>
      <PageHead title="Page Not Found" />
      <EmptyState title="This Page Does Not Exist" body="Check the address or go back to the dashboard." action={<Link to="/">Go To Dashboard</Link>} />
    </>
  );
}
