import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Card } from "../components/Card";
import { Stack } from "../components/Stack";
import { currentRound } from "../games/currentRound";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { isGameActive } from "../games/completeGame";
import { playerStandings } from "../games/playerStandings";
import { existingScore, recordScore } from "../games/recordScore";
import PageHeader from "../layout/PageHeader";
import { PLAYER_QUERY_PARAM, scoreboardPath, scoreEntryPath } from "../routes/routePaths";
import { loadGameSession } from "./loadGameSession";
import PlayerScoreGrid from "./PlayerScoreGrid";
import ScoreEntryForm from "./ScoreEntryForm";

function Notice({ message }: { message: string }) {
  return <p className="mb-4 text-text-muted">{message}</p>;
}

function PlayerChoice({ session, message }: { session: GameSession; message: string }) {
  return (
    <>
      <Notice message={message} />
      <PlayerScoreGrid standings={playerStandings(session)} entryHref={(player) => scoreEntryPath(session.id, player)} />
    </>
  );
}

function ScoreEntryCard({ session, player }: { session: GameSession; player: string }) {
  const { store } = useGameSetup();
  const navigate = useNavigate();
  const round = currentRound(session);
  const existing = existingScore(session, player, round);

  function save(points: number): boolean {
    try {
      store.save(recordScore(session, { player, round, points }));
    } catch {
      return false;
    }
    navigate(scoreboardPath(session.id));
    return true;
  }

  function totalAfter(points: number): number {
    const updated = recordScore(session, { player, round, points });
    return playerStandings(updated).find((standing) => standing.player === player)?.total ?? points;
  }

  return (
    <Stack gap="cards">
      <Card title={player}>
        <p className="text-text-muted">Round {round}</p>
      </Card>
      <Card>
        <ScoreEntryForm player={player} round={round} existingPoints={existing} totalAfter={totalAfter} onSave={save} />
      </Card>
    </Stack>
  );
}

function ScoreEntryBody({ session }: { session: GameSession }) {
  const [params] = useSearchParams();
  const player = params.get(PLAYER_QUERY_PARAM);

  if (!isGameActive(session)) return <Notice message="This game has ended." />;
  if (player === null || !session.roster.includes(player)) {
    const message = player === null ? "Choose a player to enter a score for." : "That player is not in this game. Choose a player.";
    return <PlayerChoice session={session} message={message} />;
  }
  return <ScoreEntryCard session={session} player={player} />;
}

export default function ScoreEntryScreen() {
  const { gameId = "" } = useParams();
  const { store } = useGameSetup();
  const [loaded] = useState(() => loadGameSession(store, gameId));

  return (
    <>
      <PageHeader title="Score Entry" />
      {loaded.status === "missing" && <Notice message="Game not found." />}
      {loaded.status === "unreadable" && (
        <p role="alert" className="text-danger">
          The game could not be loaded. Check that browser storage is available and try again.
        </p>
      )}
      {loaded.status === "found" && <ScoreEntryBody session={loaded.session} />}
    </>
  );
}
