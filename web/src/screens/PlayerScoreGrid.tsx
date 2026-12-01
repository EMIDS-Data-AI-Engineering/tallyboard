import { Card } from "../components/Card";
import { Grid } from "../components/Grid";
import type { PlayerStanding } from "../games/playerStandings";

const GRID_COLUMNS = 3;

interface PlayerScoreGridProps {
  standings: readonly PlayerStanding[];
}

export default function PlayerScoreGrid({ standings }: PlayerScoreGridProps) {
  return (
    <Grid columns={GRID_COLUMNS}>
      {standings.map(({ player, total }) => (
        <Card key={player}>
          <p className="break-words font-semibold">{player}</p>
          <p>
            <span className="text-sm text-text-muted">Total</span> <span className="text-3xl font-bold">{total}</span>
          </p>
        </Card>
      ))}
    </Grid>
  );
}
