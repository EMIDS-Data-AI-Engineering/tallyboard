import { useEffect, useRef } from "react";
import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import type { RankedStandings } from "../games/rankedStandings";

const HEAD_CLASSES = "px-4 py-2 text-center text-sm font-semibold text-text-muted";
const CELL_CLASSES = "px-4 py-2 text-center font-mono";
const WINNER_BADGE_CLASSES = "rounded-full px-2 py-0.5 text-xs font-bold bg-accent-lilac text-text";
const FIRST_RANK = 1;

/** Every player's rank and final total; everyone tied for first is a winner once any score exists. */
export default function FinalStandingsTable({ standings }: { standings: RankedStandings }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className={CARD_SURFACE_CLASSES}>
      <h2 ref={heading} tabIndex={-1} className={`${CARD_HEADING_CLASSES} mb-4 outline-none`}>Final standings</h2>
      <div
        role="region"
        aria-label="Final standings table"
        tabIndex={0}
        className={`overflow-x-auto rounded-md border border-border ${FOCUS_RING_CLASSES}`}
      >
        <table className="w-full min-w-[16rem] border-collapse text-text">
          <thead>
            <tr>
              <th scope="col" className={HEAD_CLASSES}>Rank</th>
              <th scope="col" className={`${HEAD_CLASSES} text-left`}>Player</th>
              <th scope="col" className={HEAD_CLASSES}>Total</th>
              <th scope="col" className={`${HEAD_CLASSES} text-left`}>Result</th>
            </tr>
          </thead>
          <tbody>
            {standings.rows.map((row) => (
              <tr key={row.player} className="border-t border-border">
                <td className={CELL_CLASSES}>{row.rank}</td>
                <th scope="row" className="px-4 py-2 text-left font-medium">
                  {row.player}
                </th>
                <td className={`${CELL_CLASSES} font-bold`}>{row.total}</td>
                <td className="px-4 py-2 text-left">
                  {standings.anyScoreEntered && row.rank === FIRST_RANK && <span className={WINNER_BADGE_CLASSES}>Winner</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
