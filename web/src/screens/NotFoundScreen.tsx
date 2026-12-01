import { Link } from "react-router-dom";
import PageHeader from "../layout/PageHeader";
import { ROUTE_PATHS } from "../routes/routePaths";

export default function NotFoundScreen() {
  return (
    <>
      <PageHeader title="Page not found" />
      <Link to={ROUTE_PATHS.home}>Back to Home</Link>
    </>
  );
}
