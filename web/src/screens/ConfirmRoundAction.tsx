import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { isGameActive } from "../games/completeGame";
import type { GameSession } from "../games/GameSession";
import { isRoundFullyScored } from "../games/isRoundFullyScored";
import { scoreboardPath } from "../routes/routePaths";
import { FOCUS_ROUND_HEADING_STATE } from "./roundHeadingFocus";
import { Notice } from "./GameNotices";
import { useAdvanceRound } from "./useAdvanceRound";

const PAST_ROUND_MESSAGE = "This is a past round. Only the current round can be confirmed.";
const UNSCORED_MESSAGE = "Every player needs a score for this round before it can be confirmed.";
const ADVANCE_FAILED_MESSAGE = "The round could not be advanced. Check that browser storage is available and try again.";

interface ConfirmRoundActionProps {
  session: GameSession;
  round: number;
}

function whyNotConfirmable(session: GameSession, round: number): string | null {
  if (round !== session.round) return PAST_ROUND_MESSAGE;
  return isRoundFullyScored(session) ? null : UNSCORED_MESSAGE;
}

/** The only writer on the summary: confirming saves the next round, then opens the Scoreboard. */
export default function ConfirmRoundAction({ session, round }: ConfirmRoundActionProps) {
  const navigate = useNavigate();
  const { advance, failed } = useAdvanceRound(session, () => navigate(scoreboardPath(session.id), { state: FOCUS_ROUND_HEADING_STATE }));
  if (!isGameActive(session)) return null;
  const reason = whyNotConfirmable(session, round);
  if (reason !== null) return <Notice message={reason} />;
  return (
    <div className={CARD_SURFACE_CLASSES}>
      <p className="mb-4 text-text-muted">Everything look correct? Confirm the scores above to continue.</p>
      {failed && <p role="alert" className="mb-4 text-danger">{ADVANCE_FAILED_MESSAGE}</p>}
      <Button onClick={advance}>Confirm &amp; start Round {round + 1}</Button>
    </div>
  );
}
