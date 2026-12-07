import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Stack } from "../components/Stack";
import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import PageHeader from "../layout/PageHeader";
import { withRoster, type GameSession } from "../games/GameSession";
import { isGameActive } from "../games/completeGame";
import { hasAnyScore } from "../games/hasAnyScore";
import { playerStandings, type PlayerStanding } from "../games/playerStandings";
import { useGameSetup } from "../games/GameSetupContext";
import { renameRosterPlayer } from "../gameSetup/sessionRoster";
import { usePlayerRegistry } from "../playerRegistry/PlayerRegistryContext";
import { PLAYER_QUERY_PARAM, ROUND_QUERY_PARAM } from "../routes/routePaths";
import type { ScoreChange } from "../games/ScoreChange";
import ScoreboardActions from "./ScoreboardActions";
import { GAME_ENDED_MESSAGE, GameLoadProblem, Notice } from "./GameNotices";
import ScoreTable from "./ScoreTable";
import { scoreCellId, START_ROUND_BUTTON_ID, STANDINGS_HEADING_ID, focusById } from "./scoreCellId";
import { Announce } from "../layout/Announcer";
import UndoNotice, { undoAnnouncement } from "./UndoNotice";
import { useScoreUndo } from "./useScoreUndo";
import ConfirmedRosterGrid from "./ConfirmedRosterGrid";
import RenamePlayerForm from "./RenamePlayerForm";
import ResumeNotice from "./ResumeNotice";
import { resumePoint } from "../games/resumePoint";
import SaveStatusLine from "./SaveStatusLine";
import { useSaveStatus } from "./useSaveStatus";
import { useRestoredGameSession } from "./useRestoredGameSession";

const ROSTER_HEADING_ID = "confirmed-players-heading";

function countLabel(count: number): string {
  return `${count} ${count === 1 ? "player" : "players"}`;
}

interface StandingsSectionProps {
  session: GameSession;
  standings: PlayerStanding[];
  focusCellId: string | null;
  onSessionChange: (session: GameSession) => void;
  onSaved: (session: GameSession, change: ScoreChange) => void;
}

function StandingsSection({ session, standings, focusCellId, onSessionChange, onSaved }: StandingsSectionProps) {
  return (
    <section aria-labelledby={STANDINGS_HEADING_ID}>
      <h2 id={STANDINGS_HEADING_ID} tabIndex={-1} className={`mb-4 ${CARD_HEADING_CLASSES}`}>
        Live standings
      </h2>
      {!isGameActive(session) && <Notice message={GAME_ENDED_MESSAGE} />}
      <ScoreTable session={session} standings={standings} focusCellId={focusCellId} onSessionChange={onSessionChange} onSaved={onSaved} />
    </section>
  );
}

interface RosterSectionProps {
  session: GameSession;
  onSessionChange: (session: GameSession) => void;
}

function RosterSection({ session, onSessionChange }: RosterSectionProps) {
  const { store } = useGameSetup();
  const registry = usePlayerRegistry();
  const [editing, setEditing] = useState<string | null>(null);
  const [focusName, setFocusName] = useState<string | null>(null);
  const { roster } = session;
  const playable = isGameActive(session);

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
      <h2 id={ROSTER_HEADING_ID} className={`mb-4 ${CARD_HEADING_CLASSES}`}>
        Confirmed players
      </h2>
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
    </section>
  );
}

function playerTotal(standings: PlayerStanding[], player: string): number {
  return standings.find((standing) => standing.player === player)?.total ?? 0;
}

function firstCellToScore(point: ReturnType<typeof resumePoint>, session: GameSession): string {
  if (point.kind === "complete") return START_ROUND_BUTTON_ID;
  const player = point.kind === "partial" ? point.unscoredPlayers[0] : session.roster[0];
  const round = point.kind === "partial" ? point.round : session.round;
  return scoreCellId(player, round);
}

function requestedCellId(params: URLSearchParams): string | null {
  const player = params.get(PLAYER_QUERY_PARAM);
  const round = Number(params.get(ROUND_QUERY_PARAM));
  return player && Number.isInteger(round) && round > 0 ? scoreCellId(player, round) : null;
}

function ScoreboardContent({
  initial,
  gameId,
  resumed,
}: {
  initial: GameSession;
  gameId: string;
  resumed: boolean;
}) {
  const [session, setSession] = useState(initial);
  const [arrivalPoint] = useState(() => resumePoint(initial));
  const [noticeOpen, setNoticeOpen] = useState(resumed);
  const [searchParams] = useSearchParams();
  const [requestedCell] = useState(() => requestedCellId(searchParams));
  const { notice, failed, undo, showSaved, closeNotice } = useScoreUndo(session, setSession);
  const { saveStatus } = useGameSetup();
  const savedStatus = useSaveStatus(saveStatus, gameId);

  function dismissResumeNotice() {
    setNoticeOpen(false);
    focusById(firstCellToScore(arrivalPoint, session));
  }

  function changeSession(changed: GameSession) {
    if (changed.round !== session.round) closeNotice();
    setSession(changed);
  }

  function resetSession(reset: GameSession) {
    closeNotice();
    setSession(reset);
  }

  function saved(changed: GameSession, change: ScoreChange) {
    setSession(changed);
    showSaved(change);
  }

  const standings = playerStandings(session);
  const undoTotal = notice ? playerTotal(standings, notice.change.player) : 0;
  const undoAnnouncementText = notice && undoAnnouncement(notice, undoTotal);
  return (
    <Stack gap="cards">
      <Announce message={undoAnnouncementText} />
      <SaveStatusLine gameId={gameId} hideSavedTime={notice !== null} />
      {noticeOpen && session === initial && <ResumeNotice point={arrivalPoint} onDismiss={dismissResumeNotice} />}
      {notice && (
        <UndoNotice
          notice={notice}
          total={undoTotal}
          failed={failed}
          savedAt={savedStatus?.kind === "saved" ? savedStatus.at : undefined}
          onUndo={undo}
          onExpire={closeNotice}
        />
      )}
      {!hasAnyScore(session) && <RosterSection key="roster" session={session} onSessionChange={changeSession} />}
      <StandingsSection session={session} standings={standings} focusCellId={requestedCell} onSessionChange={changeSession} onSaved={saved} />
      <ScoreboardActions session={session} onReset={resetSession} />
    </Stack>
  );
}

export default function ScoreboardScreen({ resumed = false }: { resumed?: boolean }) {
  const { gameId = "" } = useParams();
  const { store, backup } = useGameSetup();
  const loaded = useRestoredGameSession(store, backup, gameId);
  const session = loaded.status === "found" || loaded.status === "restored" ? loaded.session : null;

  return (
    <>
      <PageHeader title="Scoreboard" />
      {session && (
        <p className="-mt-4 mb-6 text-text-muted">
          <span>{session.name}</span> · <span>{countLabel(session.roster.length)}</span>
        </p>
      )}
      <GameLoadProblem status={loaded.status} />
      {session && <ScoreboardContent initial={session} gameId={gameId} resumed={resumed} />}
    </>
  );
}
