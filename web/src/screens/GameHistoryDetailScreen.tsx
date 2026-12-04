import { useLocation, useParams } from "react-router-dom";
import { ButtonLink } from "../components/ButtonLink";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { Stack } from "../components/Stack";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { roundByRoundBreakdown, type RoundByRoundBreakdown } from "../games/roundByRoundBreakdown";
import PageHeader from "../layout/PageHeader";
import { backLinkFor } from "../routes/historyBackLink";
import {
  COMPLETED_LABEL,
  GameLoadProblem,
  NO_SCORES_MESSAGE,
  historyIntro,
  notCompletedMessage,
} from "./GameNotices";
import ExportCsvButton from "./ExportCsvButton";
import RoundByRoundTable from "./RoundByRoundTable";
import { createdDateLabel } from "./savedTimeLabel";
import { useRestoredGameSession, type RestoredGameLoad } from "./useRestoredGameSession";

const TITLE = "Game History";
const STATUS_CLASSES = "inline-block rounded-md bg-accent-lilac px-3 py-1 text-sm font-semibold text-text";

function StatusLabel({ session, completed }: { session: GameSession; completed: boolean }) {
  return <p className={STATUS_CLASSES}>{completed ? COMPLETED_LABEL : notCompletedMessage(session.round)}</p>;
}

function History({ session, breakdown, status }: { session: GameSession; breakdown: RoundByRoundBreakdown; status: RestoredGameLoad["status"] }) {
  const back = backLinkFor(useLocation().search);
  return (
    <>
      <PageHeader title={TITLE} intro={historyIntro(session.name, createdDateLabel(session.createdAt))} />
      <GameLoadProblem status={status} />
      <Stack gap="cards">
        <div>
          <StatusLabel session={session} completed={breakdown.completed} />
        </div>
        <ExportCsvButton session={session} />
        <div className={CARD_SURFACE_CLASSES}>
          <RoundByRoundTable gameName={session.name} breakdown={breakdown} />
          {!breakdown.anyScoreEntered && <p className="mt-4 text-text-muted">{NO_SCORES_MESSAGE}</p>}
        </div>
        <div>
          <ButtonLink variant="secondary" to={back.to}>{back.label}</ButtonLink>
        </div>
      </Stack>
    </>
  );
}

export default function GameHistoryDetailScreen() {
  const { gameId = "" } = useParams();
  const { store, backup } = useGameSetup();
  const loaded = useRestoredGameSession(store, backup, gameId);
  const session = loaded.status === "found" || loaded.status === "restored" ? loaded.session : null;

  return (
    <>
      {session === null ? <PageHeader title={TITLE} /> : <History session={session} breakdown={roundByRoundBreakdown(session)} status={loaded.status} />}
      {session === null && <GameLoadProblem status={loaded.status} />}
    </>
  );
}
