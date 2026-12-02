import { Link } from "react-router-dom";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import { existingScore } from "../games/existingScore";
import type { GameSession } from "../games/GameSession";
import { isGameActive } from "../games/completeGame";
import { roundsPlayed } from "../games/roundsPlayed";
import { scoreEntryPath } from "../routes/routePaths";

const NOT_SCORED = "—";

interface RoundScoresTableProps {
  session: GameSession;
  player: string;
}

function RoundCell({ session, player, round }: RoundScoresTableProps & { round: number }) {
  const points = existingScore(session, player, round);
  if (points === null) return <span className="text-text-muted">{NOT_SCORED}</span>;
  if (!isGameActive(session)) return <span>{points}</span>;
  return (
    <Link
      to={scoreEntryPath(session.id, player, round)}
      aria-label={`Edit ${player}'s Round ${round} score, ${points}`}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 font-medium text-primary underline ${FOCUS_RING_CLASSES}`}
    >
      {points}
    </Link>
  );
}

/** One player's score for every round so far; on an active game each score links to its edit. */
export default function RoundScoresTable({ session, player }: RoundScoresTableProps) {
  const rounds = roundsPlayed(session);
  return (
    <div
      role="region"
      aria-label={`${player}'s round scores`}
      tabIndex={0}
      className={`mt-4 overflow-x-auto rounded-md border border-border ${FOCUS_RING_CLASSES}`}
    >
      <table className="w-full border-collapse text-center text-text">
        <thead>
          <tr>
            {rounds.map((round) => (
              <th key={round} scope="col" className="px-3 py-1 text-sm font-semibold text-text-muted">
                R{round}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {rounds.map((round) => (
              <td key={round} className="px-1">
                <RoundCell session={session} player={player} round={round} />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
