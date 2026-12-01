import { Card } from "../components/Card";
import { Grid } from "../components/Grid";
import type { PlayerStanding } from "../games/playerStandings";

const WIDE_SCREEN_COLUMNS = 3;

export default function PlayerScoreGrid({ standings }: { standings: readonly PlayerStanding[] }) {
  return (
    <Grid columns={WIDE_SCREEN_COLUMNS}>
      {standings.map(({ player, total }) => (
        <Card key={player}>
          <p className="break-words font-semibold text-text">{player}</p>
          <p className="mt-1 text-text-muted">
            <span className="text-sm">Total </span>
            <span className="text-3xl font-bold text-primary">{total}</span>
          </p>
        </Card>
      ))}
    </Grid>
  );
}
