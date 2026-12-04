import { Link } from "react-router-dom";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import { roundSummaryPath } from "../routes/routePaths";
import { START_ROUND_BUTTON_ID } from "./scoreCellId";

const HEADER_CLASSES = "whitespace-nowrap px-2 py-2 text-left font-semibold text-text";
const SUMMARY_LINK_CLASSES = `inline-flex min-h-11 items-center rounded-md px-1 text-primary underline ${FOCUS_RING_CLASSES}`;
const START_ROUND_CLASSES = `ml-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md bg-primary px-3 text-lg font-bold text-primary-contrast ${FOCUS_RING_CLASSES}`;

interface RoundHeaderProps {
  gameId: string;
  round: number;
  /** Next round number when a "+" belongs in this header; null otherwise. */
  startRound: number | null;
  linked: boolean;
  onStartRound: () => void;
}

/** A round's column header: opens Round Summary and, on the last column, starts the next round. */
export function RoundHeader({ gameId, round, startRound, linked, onStartRound }: RoundHeaderProps) {
  const label = `Round ${round}`;
  return (
    <th scope="col" className={HEADER_CLASSES}>
      {linked ? (
        <Link to={roundSummaryPath(gameId, round)} className={SUMMARY_LINK_CLASSES}>
          {label}
        </Link>
      ) : (
        label
      )}
      {startRound !== null && (
        <button id={START_ROUND_BUTTON_ID} type="button" className={START_ROUND_CLASSES} aria-label={`Start round ${startRound}`} onClick={onStartRound}>
          <span aria-hidden="true">+</span>
        </button>
      )}
    </th>
  );
}
