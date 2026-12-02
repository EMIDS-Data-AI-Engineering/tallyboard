import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import type { RoundSummaryRow } from "../games/roundSummary";

const NOT_SCORED = "—";
const HEAD_CLASSES = "px-4 py-2 text-center text-sm font-semibold text-text-muted";
const CELL_CLASSES = "px-4 py-2 text-center font-mono";
const VIEWED_ROUND_CLASSES = "bg-accent-lilac text-text font-bold";

interface CumulativeStandingsTableProps {
  round: number;
  rows: RoundSummaryRow[];
}

const roundsThrough = (round: number): number[] => Array.from({ length: round }, (_, index) => index + 1);
const viewedClasses = (round: number, viewed: number): string => (round === viewed ? VIEWED_ROUND_CLASSES : "");

/** Every round up to the viewed one plus the total through it; players stay in roster order. */
export default function CumulativeStandingsTable({ round, rows }: CumulativeStandingsTableProps) {
  return (
    <div className={CARD_SURFACE_CLASSES}>
      <h2 className={CARD_HEADING_CLASSES}>Cumulative standings</h2>
      <p className="mb-4 mt-1 text-sm text-text-muted">After Round {round}</p>
      <div
        role="region"
        aria-label="Cumulative standings table"
        tabIndex={0}
        className={`overflow-x-auto rounded-md border border-border ${FOCUS_RING_CLASSES}`}
      >
        <table className="w-full min-w-[20rem] border-collapse text-text">
          <thead>
            <tr>
              <th scope="col" className={`${HEAD_CLASSES} text-left`}>Player</th>
              {roundsThrough(round).map((each) => (
                <th key={each} scope="col" className={`${HEAD_CLASSES} ${viewedClasses(each, round)}`}>R{each}</th>
              ))}
              <th scope="col" className={HEAD_CLASSES}>Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.player} className="border-t border-border">
                <th scope="row" className="whitespace-nowrap px-4 py-2 text-left font-medium">{row.player}</th>
                {row.perRound.map((points, index) => (
                  <td key={index} className={`${CELL_CLASSES} ${viewedClasses(index + 1, round)}`}>{points ?? NOT_SCORED}</td>
                ))}
                <td className={`${CELL_CLASSES} font-bold`}>{row.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
