import { useParams } from "react-router-dom";
import { Stack } from "../components/Stack";
import { isGameActive } from "../games/completeGame";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { roundSummary } from "../games/roundSummary";
import PageHeader from "../layout/PageHeader";
import ConfirmRoundAction from "./ConfirmRoundAction";
import CumulativeStandingsTable from "./CumulativeStandingsTable";
import { GAME_ENDED_MESSAGE, GameLoadProblem, Notice } from "./GameNotices";
import RoundScoresCard from "./RoundScoresCard";
import SaveStatusLine from "./SaveStatusLine";
import { summaryRound } from "./summaryRound";
import { useRestoredGameSession } from "./useRestoredGameSession";

const TITLE = "Round Summary";

function SummaryContent({ session, round }: { session: GameSession; round: number }) {
  const rows = roundSummary(session, round);
  const active = isGameActive(session);
  return (
    <Stack gap="cards">
      <SaveStatusLine gameId={session.id} />
      {!active && <Notice message={GAME_ENDED_MESSAGE} />}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:items-start">
        <RoundScoresCard gameId={session.id} round={round} rows={rows} editable={active} />
        <CumulativeStandingsTable round={round} rows={rows} />
      </div>
      <ConfirmRoundAction session={session} round={round} />
    </Stack>
  );
}

function LoadedSummary({ session, roundParam }: { session: GameSession; roundParam: string | undefined }) {
  const round = summaryRound(roundParam, session);
  if (round === null) {
    return (
      <>
        <PageHeader title={TITLE} />
        <Notice message={`Round ${roundParam ?? ""} is not available. Choose a round from 1 to ${session.round}.`} />
      </>
    );
  }
  return (
    <>
      <PageHeader title={TITLE} intro={`${session.name} · Round ${round}`} />
      <SummaryContent session={session} round={round} />
    </>
  );
}

export default function RoundSummaryScreen() {
  const { gameId = "", round: roundParam } = useParams();
  const { store, backup } = useGameSetup();
  const loaded = useRestoredGameSession(store, backup, gameId);
  const session = loaded.status === "found" || loaded.status === "restored" ? loaded.session : null;

  return (
    <>
      {session ? <LoadedSummary session={session} roundParam={roundParam} /> : <PageHeader title={TITLE} />}
      <GameLoadProblem status={loaded.status} />
    </>
  );
}
