import { Link } from "react-router-dom";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import { ROUTE_PATHS } from "../routes/routePaths";

const BRAND_NAME = "Tallyboard";
const NEW_GAME_CLASSES = `rounded-md bg-primary px-4 py-2 font-semibold text-primary-contrast ${FOCUS_RING_CLASSES}`;
const BRAND_CLASSES = `rounded-md font-heading text-xl font-bold text-primary ${FOCUS_RING_CLASSES}`;

export default function AppHeader() {
  return (
    <header className="border-b border-accent-pink bg-surface">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to={ROUTE_PATHS.home} className={BRAND_CLASSES}>
          {BRAND_NAME}
        </Link>
        <Link to={ROUTE_PATHS.createGame} className={NEW_GAME_CLASSES}>
          New game
        </Link>
      </div>
    </header>
  );
}
