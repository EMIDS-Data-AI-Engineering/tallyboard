import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Card } from "../components/Card";
import { Stack } from "../components/Stack";
import { currentRound } from "../games/currentRound";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { isGameActive } from "../games/completeGame";
import { playerStandings } from "../games/playerStandings";
import { existingScore } from "../games/existingScore";
import { recordScore } from "../games/recordScore";
import { removeScore } from "../games/removeScore";
import PageHeader from "../layout/PageHeader";
import { PLAYER_QUERY_PARAM, scoreboardPath, scoreEntryPath } from "../routes/routePaths";
import { GAME_ENDED_MESSAGE, GameLoadProblem, Notice } from "./GameNotices";
import { loadGameSession } from "./loadGameSession";
import PlayerScoreGrid from "./PlayerScoreGrid";
import RoundBanner from "./RoundBanner";
import ScoreEntryForm from "./ScoreEntryForm";

function PlayerChoice({ session, message }: { session: GameSession; message: string }) {
  return (
    <Stack gap="cards">
      <RoundBanner round={currentRound(session)} />
      <Notice message={message} />
      <PlayerScoreGrid standings={playerStandings(session)} entryHref={(player) => scoreEntryPath(session.id, player)} />
    </Stack>
  );
}

function ScoreEntryCard({ session, player }: { session: GameSession; player: string }) {
  const { store } = useGameSetup();
  const navigate = useNavigate();
  const round = currentRound(session);
  const existing = existingScore(session, player, round);

  function saveAndReturn(updated: () => GameSession): boolean {
    try {
      store.save(updated());
    } catch {
      return false;
    }
    navigate(scoreboardPath(session.id));
    return true;
  }

  const save = (points: number) => saveAndReturn(() => recordScore(session, { player, round, points }));
  const remove = () => saveAndReturn(() => removeScore(session, { player, round }));

  function totalOf(updated: GameSession, fallback: number): number {
    return playerStandings(updated).find((standing) => standing.player === player)?.total ?? fallback;
  }

  const totalAfter = (points: number) => totalOf(recordScore(session, { player, round, points }), points);
  const totalAfterDelete = existing === null ? 0 : totalOf(removeScore(session, { player, round }), 0);

  return (
    <Stack gap="cards">
      <RoundBanner round={round} />
      <Card title={player}>
        <p className="text-text-muted">Enter this player's points below.</p>
      </Card>
      <Card>
        <ScoreEntryForm
          player={player}
          round={round}
          existingPoints={existing}
          totalAfter={totalAfter}
          onSave={save}
          totalAfterDelete={totalAfterDelete}
          onDelete={remove}
        />
      </Card>
    </Stack>
  );
}

function ScoreEntryBody({ session }: { session: GameSession }) {
  const [params] = useSearchParams();
  const player = params.get(PLAYER_QUERY_PARAM);

  if (!isGameActive(session)) return <Notice message={GAME_ENDED_MESSAGE} />;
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
      <GameLoadProblem status={loaded.status} />
      {loaded.status === "found" && <ScoreEntryBody session={loaded.session} />}
    </>
  );
}
