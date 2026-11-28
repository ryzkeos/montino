import { Link } from "react-router-dom";
import { EmptyState } from "../components/common/empty_state";

export const NotFoundPage = () => (
  <EmptyState title="Page Not Found" body="This page does not exist. Go back to your films." icon="search" action={<Link to="/">Go To Films</Link>} />
);
