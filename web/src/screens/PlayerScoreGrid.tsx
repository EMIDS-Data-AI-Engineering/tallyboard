import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card } from "../components/Card";
import { Grid } from "../components/Grid";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import type { PlayerStanding } from "../games/playerStandings";

const WIDE_SCREEN_COLUMNS = 3;

interface PlayerScoreGridProps {
  standings: readonly PlayerStanding[];
  /** When given, each card becomes a link to this address (tap to enter a score). */
  entryHref?: (player: string) => string;
  /** When given, rendered below each card's link, for extra per-player content. */
  renderDetail?: (player: string) => ReactNode;
}

function StandingContent({ player, total }: PlayerStanding) {
  return (
    <>
      <p className="break-words font-semibold text-text">{player}</p>
      <p className="mt-1 text-text-muted">
        <span className="text-sm">Total </span>
        <span className="text-3xl font-bold text-primary">{total}</span>
      </p>
    </>
  );
}

function EntryLink({ standing, href }: { standing: PlayerStanding; href: string }): ReactNode {
  return (
    <Link
      to={href}
      aria-label={`Enter score for ${standing.player}, total ${standing.total}`}
      className={`block min-h-11 rounded-md ${FOCUS_RING_CLASSES}`}
    >
      <StandingContent {...standing} />
    </Link>
  );
}

export default function PlayerScoreGrid({ standings, entryHref, renderDetail }: PlayerScoreGridProps) {
  return (
    <Grid columns={WIDE_SCREEN_COLUMNS}>
      {standings.map((standing) => (
        <Card key={standing.player}>
          {entryHref ? <EntryLink standing={standing} href={entryHref(standing.player)} /> : <StandingContent {...standing} />}
          {renderDetail && <> {renderDetail(standing.player)}</>}
        </Card>
      ))}
    </Grid>
  );
}
