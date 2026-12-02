import { Button } from "../components/Button";
import type { GameSession } from "../games/GameSession";
import ConfirmationPanel from "./ConfirmationPanel";
import { resetConsequenceText } from "./resetConsequence";
import { useResetScores } from "./useResetScores";

const CONFIRMATION_TITLE_ID = "reset-scores-title";

interface ResetScoresActionProps {
  session: GameSession;
  confirming: boolean;
  onConfirmingChange: (confirming: boolean) => void;
  onReset: (reset: GameSession) => void;
}

export default function ResetScoresAction({ session, confirming, onConfirmingChange, onReset }: ResetScoresActionProps) {
  const { failed, button, request, cancel, confirm } = useResetScores({
    session,
    onReset,
    onOpenChange: onConfirmingChange,
  });

  return (
    <div>
      {failed && (
        <p role="alert" className="mb-2 text-danger">
          The scores could not be reset. Check that browser storage is available and try again.
        </p>
      )}
      <Button ref={button} variant="secondary" className="min-h-11" onClick={request}>
        Reset scores
      </Button>
      {confirming && (
        <ConfirmationPanel
          titleId={CONFIRMATION_TITLE_ID}
          title="Reset all scores?"
          confirmLabel="Yes, reset scores"
          initialFocus="cancel"
          onConfirm={confirm}
          onCancel={cancel}
        >
          {resetConsequenceText(session.scores.length, session.roster)}
        </ConfirmationPanel>
      )}
    </div>
  );
}
