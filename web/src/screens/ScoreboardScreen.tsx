import { memo, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { Stack } from "../components/Stack";
import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import PageHeader from "../layout/PageHeader";
import { withRoster, type GameSession } from "../games/GameSession";
import { isGameActive } from "../games/completeGame";
import { hasGameStarted } from "../games/hasGameStarted";
import { leadingPlayers } from "../games/leadingPlayers";
import { playerStandings, type PlayerStanding } from "../games/playerStandings";
import { useGameSetup } from "../games/GameSetupContext";
import {
  canConfirmRoster,
  renameRosterPlayer,
} from "../gameSetup/sessionRoster";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { scoreEntryPath } from "../routes/routePaths";
import ScoreboardActions from "./ScoreboardActions";
import { GAME_ENDED_MESSAGE, GameLoadProblem, Notice } from "./GameNotices";
import PlayerScoreGrid from "./PlayerScoreGrid";
import RoundScoresTable from "./RoundScoresTable";
import LiveRegion from "./LiveRegion";
import UndoNotice, { undoAnnouncement } from "./UndoNotice";
import { useScoreUndo } from "./useScoreUndo";
import ConfirmedRosterGrid from "./ConfirmedRosterGrid";
import RenamePlayerForm from "./RenamePlayerForm";
import RoundProgress, { ROUND_HEADING_ID } from "./RoundProgress";
import ResumeNotice from "./ResumeNotice";
import { resumePoint } from "../games/resumePoint";
import SaveStatusLine from "./SaveStatusLine";
import { useSaveStatus } from "./useSaveStatus";
import { useRestoredGameSession } from "./useRestoredGameSession";

const ROSTER_HEADING_ID = "confirmed-players-heading";
const STANDINGS_HEADING_ID = "live-standings-heading";

function countLabel(count: number): string {
  return `${count} ${count === 1 ? "player" : "players"}`;
}

function StandingsSection({ session, standings }: { session: GameSession; standings: PlayerStanding[] }) {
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
        standings={standings}
        leaders={leadingPlayers(session)}
        entryHref={entryHref}
        renderDetail={(player) => <RoundScoresTable session={session} player={player} />}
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

function playerTotal(standings: PlayerStanding[], player: string): number {
  return standings.find((standing) => standing.player === player)?.total ?? 0;
}

// Memoised so announcing a message (which re-renders the screen) does not recompute the standings.
const ScoreboardContent = memo(function ScoreboardContent({
  initial,
  gameId,
  resumed,
  onAnnounce,
}: {
  initial: GameSession;
  gameId: string;
  resumed: boolean;
  onAnnounce: (message: string | null) => void;
}) {
  const [session, setSession] = useState(initial);
  const [arrivalPoint] = useState(() => resumePoint(initial));
  const [noticeOpen, setNoticeOpen] = useState(resumed);
  const { notice, failed, undo, closeNotice } = useScoreUndo(session, setSession);
  const { saveStatus } = useGameSetup();
  const savedStatus = useSaveStatus(saveStatus, gameId);

  function changeSession(changed: GameSession) {
    if (changed.round !== session.round) closeNotice();
    setSession(changed);
  }

  function dismissResumeNotice() {
    setNoticeOpen(false);
    document.getElementById(ROUND_HEADING_ID)?.focus();
  }

  function resetSession(reset: GameSession) {
    closeNotice();
    setSession(reset);
  }

  const standings = playerStandings(session);
  const roundProgress = isGameActive(session) && session.roster.length > 0 && (
    <RoundProgress
      key="round-progress"
      session={session}
      onSessionChange={changeSession}
    />
  );
  const undoTotal = notice ? playerTotal(standings, notice.change.player) : 0;
  const undoNotice = notice && (
    <UndoNotice
      key="undo-notice"
      notice={notice}
      total={undoTotal}
      failed={failed}
      savedAt={savedStatus?.kind === "saved" ? savedStatus.at : undefined}
      onUndo={undo}
      onExpire={closeNotice}
    />
  );
  const roundFirst = hasGameStarted(session);
  const undoAnnouncementText = notice && undoAnnouncement(notice, undoTotal);
  useEffect(() => onAnnounce(undoAnnouncementText), [undoAnnouncementText]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Stack gap="cards">
      <SaveStatusLine gameId={gameId} hideSavedTime={notice !== null} />
      {noticeOpen && session === initial && <ResumeNotice point={arrivalPoint} onDismiss={dismissResumeNotice} />}
      {roundFirst && roundProgress}
      {roundFirst && undoNotice}
      <RosterSection
        key="roster"
        session={session}
        gameId={gameId}
        onSessionChange={changeSession}
      />
      {!roundFirst && roundProgress}
      {!roundFirst && undoNotice}
      <StandingsSection session={session} standings={standings} />
      <ScoreboardActions session={session} onReset={resetSession} />
    </Stack>
  );
});

export default function ScoreboardScreen({ resumed = false }: { resumed?: boolean }) {
  const { gameId = "" } = useParams();
  const { store, backup } = useGameSetup();
  const loaded = useRestoredGameSession(store, backup, gameId);
  const session = loaded.status === "found" || loaded.status === "restored" ? loaded.session : null;
  const [announcement, setAnnouncement] = useState<string | null>(null);

  return (
    <>
      <LiveRegion message={announcement} />
      <PageHeader title="Scoreboard" />
      <GameLoadProblem status={loaded.status} />
      {session && <ScoreboardContent initial={session} gameId={gameId} resumed={resumed} onAnnounce={setAnnouncement} />}
    </>
  );
}
