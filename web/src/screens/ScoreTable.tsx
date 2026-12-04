import { useEffect, useState } from "react";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import type { GameSession } from "../games/GameSession";
import { existingScore } from "../games/existingScore";
import { isGameActive } from "../games/completeGame";
import { leadingPlayers } from "../games/leadingPlayers";
import type { PlayerStanding } from "../games/playerStandings";
import type { ScoreChange } from "../games/ScoreChange";
import { RoundHeader } from "./ScoreTableHeader";
import ScoreTableCell from "./ScoreTableCell";
import { focusById, scoreCellId } from "./scoreCellId";
import { useAdvanceRound } from "./useAdvanceRound";
import { useScoreTable } from "./useScoreTable";

const LEADER_BADGE_CLASSES = "mt-1 block w-fit rounded-full bg-accent-lilac px-2 py-0.5 text-xs font-bold text-text";
const NAME_CELL_CLASSES = "sticky left-0 z-10 max-w-[7rem] break-words bg-surface px-3 py-2 text-left font-medium text-text";
const LEADER_NAME_CLASSES = "border-l-4 border-primary";
const ADVANCE_FAILED_MESSAGE = "The next round could not be saved. Try again.";
const REGION_LABEL = "Scores by round, scroll sideways for more rounds";

interface ScoreTableProps {
  session: GameSession;
  standings: readonly PlayerStanding[];
  focusCellId?: string | null;
  onSessionChange: (session: GameSession) => void;
  onSaved: (session: GameSession, change: ScoreChange) => void;
}

const roundsOf = (session: GameSession): number[] => Array.from({ length: session.round }, (_, index) => index + 1);
const currentRoundHasScore = (session: GameSession): boolean => session.scores.some((entry) => entry.round === session.round);

function ScoreTable({ session, standings, focusCellId = null, onSessionChange, onSaved }: ScoreTableProps) {
  const active = isGameActive(session);
  const table = useScoreTable(session, onSaved);
  const [focusId, setFocusId] = useState<string | null>(focusCellId);
  const advance = useAdvanceRound(session, (advanced) => {
    onSessionChange(advanced);
    setFocusId(scoreCellId(advanced.roster[0], advanced.round));
  });
  const leaders = leadingPlayers(session);
  const canStartRound = active && currentRoundHasScore(session);

  useEffect(() => {
    if (focusId) focusById(focusId);
  }, [focusId]);

  return (
    <>
      {advance.failed && (
        <p role="alert" className="mb-2 text-danger">
          {ADVANCE_FAILED_MESSAGE}
        </p>
      )}
    <div role="region" tabIndex={0} aria-label={REGION_LABEL} className={`overflow-x-auto rounded-md border-2 border-border ${FOCUS_RING_CLASSES}`}>
      <table className="w-full border-collapse text-text">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-10 bg-surface px-3 py-2 text-left font-semibold">
              Player
            </th>
            {roundsOf(session).map((round) => (
              <RoundHeader
                key={round}
                gameId={session.id}
                round={round}
                linked
                startRound={canStartRound && round === session.round ? round + 1 : null}
                onStartRound={advance.advance}
              />
            ))}
            <th scope="col" className="px-3 py-2 text-right font-semibold">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {standings.map(({ player, total }) => {
            const isLeader = leaders.includes(player);
            return (
              <tr key={player} className="border-t border-border">
                <th scope="row" className={`${NAME_CELL_CLASSES} ${isLeader ? LEADER_NAME_CLASSES : ""}`}>
                  {player}
                  {isLeader && <span className={LEADER_BADGE_CLASSES}>Leader</span>}
                  {isLeader && <span className="sr-only">, leader</span>}
                </th>
                {roundsOf(session).map((round) => {
                  const saved = existingScore(session, player, round);
                  return active ? (
                    <ScoreTableCell
                      key={round}
                      player={player}
                      round={round}
                      value={table.draftFor(player, round) ?? (saved === null ? "" : String(saved))}
                      error={table.errorFor(player, round)}
                      onChange={(text) => table.edit(player, round, text)}
                      onCommit={(text) => table.commit(player, round, text)}
                      onEnter={(text) => table.enter(player, round, text)}
                    />
                  ) : (
                    <td key={round} className="px-3 py-2 font-mono">
                      {saved ?? "—"}
                    </td>
                  );
                })}
                <td className="px-3 py-2 text-right font-mono font-bold">{total}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    </>
  );
}

export default ScoreTable;
