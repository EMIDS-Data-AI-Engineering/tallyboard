import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { Stack } from "../components/Stack";
import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import PageHeader from "../layout/PageHeader";
import { withRoster, type GameSession } from "../games/GameSession";
import { isGameActive } from "../games/completeGame";
import { hasGameStarted } from "../games/hasGameStarted";
import { playerStandings } from "../games/playerStandings";
import { useGameSetup } from "../games/GameSetupContext";
import {
  canConfirmRoster,
  renameRosterPlayer,
} from "../gameSetup/sessionRoster";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { scoreEntryPath } from "../routes/routePaths";
import EndGameAction from "./EndGameAction";
import { GAME_ENDED_MESSAGE, GameLoadProblem, Notice } from "./GameNotices";
import PlayerScoreGrid from "./PlayerScoreGrid";
import ConfirmedRosterGrid from "./ConfirmedRosterGrid";
import { loadGameSession } from "./loadGameSession";
import RenamePlayerForm from "./RenamePlayerForm";
import RoundProgress from "./RoundProgress";

const ROSTER_HEADING_ID = "confirmed-players-heading";
const STANDINGS_HEADING_ID = "live-standings-heading";

function countLabel(count: number): string {
  return `${count} ${count === 1 ? "player" : "players"}`;
}

function StandingsSection({ session }: { session: GameSession }) {
  const entryHref = isGameActive(session)
    ? (player: string) => scoreEntryPath(session.id, player)
    : undefined;
  return (
    <section aria-labelledby={STANDINGS_HEADING_ID}>
      <h2 id={STANDINGS_HEADING_ID} className={`mb-4 ${CARD_HEADING_CLASSES}`}>
        Live standings
      </h2>
      {!isGameActive(session) && <Notice message={GAME_ENDED_MESSAGE} />}
      <PlayerScoreGrid
        standings={playerStandings(session)}
        entryHref={entryHref}
      />
    </section>
  );
}

interface RosterSectionProps {
  session: GameSession;
  gameId: string;
  onSessionChange: (session: GameSession) => void;
}

function RosterSection({
  session,
  gameId,
  onSessionChange,
}: RosterSectionProps) {
  const { store } = useGameSetup();
  const registry = usePlayerRegistry();
  const navigate = useNavigate();
  const [editing, setEditing] = useState<string | null>(null);
  const [focusName, setFocusName] = useState<string | null>(null);
  const { roster } = session;
  const playable = isGameActive(session);
  const beginnable = playable && !hasGameStarted(session);

  function startEditing(name: string) {
    setFocusName(null);
    setEditing(name);
  }

  function stopEditing(returnFocusTo: string) {
    setEditing(null);
    setFocusName(returnFocusTo);
  }

  function rename(from: string, rawName: string) {
    const renamedRoster = renameRosterPlayer(roster, from, rawName);
    const renamed = withRoster(session, renamedRoster);
    store.save(renamed);
    registry.registerPlayer(rawName);
    onSessionChange(renamed);
    stopEditing(renamedRoster[roster.indexOf(from)]);
  }

  return (
    <section
      aria-labelledby={ROSTER_HEADING_ID}
      className={CARD_SURFACE_CLASSES}
    >
      <h2 id={ROSTER_HEADING_ID} className={CARD_HEADING_CLASSES}>
        Confirmed players
      </h2>
      <p className="mb-4 mt-1 text-sm text-text-muted">
        {session.name} · {countLabel(roster.length)}
      </p>
      {roster.length === 0 && (
        <Notice message="No players are confirmed for this game." />
      )}
      <ConfirmedRosterGrid
        names={roster}
        onEdit={playable ? startEditing : undefined}
        focusName={focusName}
        renderEditor={(name) =>
          name === editing ? (
            <RenamePlayerForm
              currentName={name}
              onRename={(rawName) => rename(name, rawName)}
              onCancel={() => stopEditing(name)}
            />
          ) : null
        }
      />
      {beginnable && (
        <Button
          className="mt-6"
          disabled={!canConfirmRoster(roster)}
          onClick={() => navigate(scoreEntryPath(gameId))}
        >
          Begin Game
        </Button>
      )}
    </section>
  );
}

function ScoreboardContent({
  initial,
  gameId,
}: {
  initial: GameSession;
  gameId: string;
}) {
  const [session, setSession] = useState(initial);

  const roundProgress = isGameActive(session) && session.roster.length > 0 && (
    <RoundProgress
      key="round-progress"
      session={session}
      onSessionChange={setSession}
    />
  );
  const roundFirst = hasGameStarted(session);
  return (
    <Stack gap="cards">
      {roundFirst && roundProgress}
      <RosterSection
        key="roster"
        session={session}
        gameId={gameId}
        onSessionChange={setSession}
      />
      {!roundFirst && roundProgress}
      <StandingsSection session={session} />
      {isGameActive(session) && <EndGameAction session={session} />}
    </Stack>
  );
}

export default function ScoreboardScreen() {
  const { gameId = "" } = useParams();
  const { store } = useGameSetup();
  const [loaded] = useState(() => loadGameSession(store, gameId));

  return (
    <>
      <PageHeader title="Scoreboard" />
      <GameLoadProblem status={loaded.status} />
      {loaded.status === "found" && (
        <ScoreboardContent initial={loaded.session} gameId={gameId} />
      )}
    </>
  );
}
