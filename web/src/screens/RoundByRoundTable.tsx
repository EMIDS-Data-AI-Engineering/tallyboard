import { FOCUS_RING_CLASSES } from "../components/focusRing";
import type { RoundByRoundBreakdown } from "../games/roundByRoundBreakdown";
import {
  FINAL_TOTAL_LABEL,
  HISTORY_REGION_LABEL,
  HISTORY_ROUND_COLUMN_LABEL,
  TOTAL_SO_FAR_LABEL,
  historyRoundLabel,
  historyTableCaption,
} from "./GameNotices";

const NOT_SCORED = "—";
const HEAD_CLASSES = "px-4 py-2 text-center text-sm font-semibold text-text-muted";
const CELL_CLASSES = "px-4 py-2 text-center font-mono";
const LABEL_CLASSES = "sticky left-0 whitespace-nowrap border-r border-border bg-surface px-4 py-2 text-left font-medium";

interface RoundByRoundTableProps {
  gameName: string;
  breakdown: RoundByRoundBreakdown;
}

/** Read-only: one column per player in roster order, one row per round, then the totals. */
export default function RoundByRoundTable({ gameName, breakdown }: RoundByRoundTableProps) {
  const { players, rounds, totals, completed, anyScoreEntered } = breakdown;
  return (
    <div
      role="region"
      aria-label={HISTORY_REGION_LABEL}
      tabIndex={0}
      className={`overflow-x-auto rounded-md border border-border ${FOCUS_RING_CLASSES}`}
    >
      <table className="w-full min-w-[20rem] border-collapse text-text">
        <caption className="px-4 py-2 text-left text-sm text-text-muted">{historyTableCaption(gameName)}</caption>
        <thead>
          <tr>
            <th scope="col" className={`${LABEL_CLASSES} text-sm font-semibold text-text-muted`}>{HISTORY_ROUND_COLUMN_LABEL}</th>
            {players.map((player) => (
              <th key={player} scope="col" className={HEAD_CLASSES}>{player}</th>
            ))}
          </tr>
        </thead>
        {anyScoreEntered && (
          <tbody>
            {rounds.map(({ round, points }) => (
              <tr key={round} className="border-t border-border">
                <th scope="row" className={LABEL_CLASSES}>{historyRoundLabel(round)}</th>
                {points.map((each, index) => (
                  <td key={players[index]} className={CELL_CLASSES}>{each ?? NOT_SCORED}</td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-border">
              <th scope="row" className={`${LABEL_CLASSES} font-bold`}>{completed ? FINAL_TOTAL_LABEL : TOTAL_SO_FAR_LABEL}</th>
              {totals.map((total, index) => (
                <td key={players[index]} className={`${CELL_CLASSES} font-bold`}>{total}</td>
              ))}
            </tr>
          </tbody>
        )}
      </table>
    </div>
  );
}
