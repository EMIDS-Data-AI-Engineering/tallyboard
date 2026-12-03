import { useParams } from "react-router-dom";
import { ButtonLink } from "../components/ButtonLink";
import { Stack } from "../components/Stack";
import { isGameActive } from "../games/completeGame";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { rankedStandings } from "../games/rankedStandings";
import { roundSummary } from "../games/roundSummary";
import PageHeader from "../layout/PageHeader";
import { ROUTE_PATHS, scoreboardPath } from "../routes/routePaths";
import CumulativeStandingsTable from "./CumulativeStandingsTable";
import FinalStandingsTable from "./FinalStandingsTable";
import { GAME_NOT_ENDED_MESSAGE, GameLoadProblem, Notice } from "./GameNotices";
import ResultsSavedNotice from "./ResultsSavedNotice";
import SaveStatusLine from "./SaveStatusLine";
import { useRestoredGameSession, type RestoredGameLoad } from "./useRestoredGameSession";

const TITLE = "Game Summary";

function EndedSummary({ session, status }: { session: GameSession; status: RestoredGameLoad["status"] }) {
  const standings = rankedStandings(roundSummary(session, session.round));
  return (
    <>
      <PageHeader title={TITLE} intro={`${session.name} · Final results`} />
      <GameLoadProblem status={status} />
      <Stack gap="cards">
        <SaveStatusLine gameId={session.id} hideSavedTime />
        <ResultsSavedNotice gameName={session.name} />
        <FinalStandingsTable standings={standings} />
        <div>
          <ButtonLink to={ROUTE_PATHS.home}>Done</ButtonLink>
        </div>
        <CumulativeStandingsTable round={session.round} rows={standings.rows} />
      </Stack>
    </>
  );
}

function NotEnded({ session, status }: { session: GameSession; status: RestoredGameLoad["status"] }) {
  return (
    <>
      <PageHeader title={TITLE} />
      <GameLoadProblem status={status} />
      <Notice message={GAME_NOT_ENDED_MESSAGE} />
      <ButtonLink to={scoreboardPath(session.id)}>Back to Scoreboard</ButtonLink>
    </>
  );
}

export default function GameSummaryScreen() {
  const { gameId = "" } = useParams();
  const { store, backup } = useGameSetup();
  const loaded = useRestoredGameSession(store, backup, gameId);
  const session = loaded.status === "found" || loaded.status === "restored" ? loaded.session : null;

  return (
    <>
      {session === null && (
        <>
          <PageHeader title={TITLE} />
          <GameLoadProblem status={loaded.status} />
        </>
      )}
      {session !== null && (isGameActive(session) ? <NotEnded session={session} status={loaded.status} /> : <EndedSummary session={session} status={loaded.status} />)}
    </>
  );
}
