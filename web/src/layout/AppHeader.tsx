import { Link } from "react-router-dom";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import { ROUTE_PATHS } from "../routes/routePaths";

const BRAND_NAME = "Tallyboard";
const BRAND_CLASSES = `rounded-md font-heading text-xl font-bold text-primary ${FOCUS_RING_CLASSES}`;

export default function AppHeader() {
  return (
    <header className="border-b border-accent-pink bg-surface">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to={ROUTE_PATHS.home} className={BRAND_CLASSES}>
          {BRAND_NAME}
        </Link>
      </div>
    </header>
  );
}
