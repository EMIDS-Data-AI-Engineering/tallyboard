import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card } from "../components/Card";
import { Grid } from "../components/Grid";
import { FOCUS_RING_CLASSES } from "../components/focusRing";
import type { PlayerStanding } from "../games/playerStandings";

const LEADER_BADGE_CLASSES = "inline-block rounded-full bg-accent-lilac px-2 py-0.5 text-xs font-bold text-text";

interface PlayerScoreGridProps {
  standings: readonly PlayerStanding[];
  /** When given, each card becomes a link to this address (tap to enter a score). */
  entryHref?: (player: string) => string;
  /** When given, rendered below each card's link, for extra per-player content. */
  renderDetail?: (player: string) => ReactNode;
  /** Players to highlight as leaders; none by default. */
  leaders?: readonly string[];
}

function StandingContent({ player, total, isLeader }: PlayerStanding & { isLeader: boolean }) {
  return (
    <>
      {isLeader && <span className={LEADER_BADGE_CLASSES}>Leader</span>}
      <p className="break-words font-semibold text-text">{player}</p>
      <p className="mt-1 text-text-muted">
        <span className="text-sm">Total </span>
        <span className="text-3xl font-bold text-primary">{total}</span>
      </p>
    </>
  );
}

function EntryLink({ standing, href, isLeader }: { standing: PlayerStanding; href: string; isLeader: boolean }): ReactNode {
  const leaderSuffix = isLeader ? ", leader" : "";
  return (
    <Link
      to={href}
      aria-label={`Enter score for ${standing.player}, total ${standing.total}${leaderSuffix}`}
      className={`block min-h-11 rounded-md ${FOCUS_RING_CLASSES}`}
    >
      <StandingContent {...standing} isLeader={isLeader} />
    </Link>
  );
}

function StandingGroup({ standing, isLeader }: { standing: PlayerStanding; isLeader: boolean }): ReactNode {
  const leaderSuffix = isLeader ? ", leader" : "";
  return (
    <div role="group" aria-label={`${standing.player}, total ${standing.total}${leaderSuffix}`}>
      <StandingContent {...standing} isLeader={isLeader} />
    </div>
  );
}

export default function PlayerScoreGrid({ standings, entryHref, renderDetail, leaders = [] }: PlayerScoreGridProps) {
  return (
    <Grid columns="fill">
      {standings.map((standing) => {
        const isLeader = leaders.includes(standing.player);
        return (
          <Card key={standing.player} highlighted={isLeader}>
            {entryHref ? (
              <EntryLink standing={standing} href={entryHref(standing.player)} isLeader={isLeader} />
            ) : (
              <StandingGroup standing={standing} isLeader={isLeader} />
            )}
            {renderDetail && <> {renderDetail(standing.player)}</>}
          </Card>
        );
      })}
    </Grid>
  );
}
