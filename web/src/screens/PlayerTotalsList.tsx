import type { PlayerStanding } from "../games/playerStandings";
import { PLAYER_TOTALS_LABEL, playerTotalLabel } from "./GameNotices";

export default function PlayerTotalsList({ standings }: { standings: readonly PlayerStanding[] }) {
  return (
    <ul aria-label={PLAYER_TOTALS_LABEL} className="mt-3 flex flex-col gap-1 text-text">
      {standings.map(({ player, total }) => (
        <li key={player}>{playerTotalLabel(player, total)}</li>
      ))}
    </ul>
  );
}
