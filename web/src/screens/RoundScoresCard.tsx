import { Link } from "react-router-dom";
import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import type { RoundSummaryRow } from "../games/roundSummary";
import { scoreboardCellPath } from "../routes/routePaths";

const LINK_CLASSES = `inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 font-medium text-primary underline ${FOCUS_RING_CLASSES}`;

interface EntryProps {
  gameId: string;
  round: number;
  row: RoundSummaryRow;
  editable: boolean;
}

function EntryValue({ gameId, round, row, editable }: EntryProps) {
  const { player, points } = row;
  const href = scoreboardCellPath(gameId, player, round);
  if (!editable) return <span className="font-mono font-bold">{points ?? "—"}</span>;
  if (points === null) {
    return <Link to={href} aria-label={`Enter score for ${player}, Round ${round}`} className={LINK_CLASSES}>Enter score</Link>;
  }
  return <Link to={href} aria-label={`Edit ${player}'s Round ${round} score, ${points}`} className={`font-mono ${LINK_CLASSES}`}>{points}</Link>;
}

interface RoundScoresCardProps {
  gameId: string;
  round: number;
  rows: RoundSummaryRow[];
  editable: boolean;
}

/** This round's points per player; on an active game each entry links to its edit. */
export default function RoundScoresCard({ gameId, round, rows, editable }: RoundScoresCardProps) {
  return (
    <div className={CARD_SURFACE_CLASSES}>
      <h2 className={CARD_HEADING_CLASSES}>Round {round} scores</h2>
      <p className="mt-1 text-sm text-text-muted">Points added this round only</p>
      <ul className="mt-4 flex flex-col gap-1">
        {rows.map((row) => (
          <li key={row.player} className="flex items-center justify-between gap-2 rounded-md px-2 py-1 text-text">
            <span className="min-w-0 break-words font-medium">{row.player}</span>
            <EntryValue gameId={gameId} round={round} row={row} editable={editable} />
          </li>
        ))}
      </ul>
    </div>
  );
}
