import { useRef, useState } from "react";
import { Button } from "../components/Button";
import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { isRoundFullyScored } from "../games/isRoundFullyScored";
import { unscoredPlayers } from "../games/unscoredPlayers";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { dismissPrompt, isPromptDismissed } from "./roundPromptDismissal";
import { useAdvanceRound } from "./useAdvanceRound";

const ROUND_HEADING_ID = "round-progress-heading";

function playersLabel(count: number): string {
  return `${count} ${count === 1 ? "player" : "players"}`;
}

function pendingHint(pending: number): string {
  return pending === 0 ? "All players scored" : `${playersLabel(pending)} not scored yet`;
}

interface AdvancePromptProps {
  round: number;
  onAdvance: () => void;
  onDismiss: () => void;
}

function AdvancePrompt({ round, onAdvance, onDismiss }: AdvancePromptProps) {
  return (
    <div role="status" className="mt-4 rounded-md border-2 border-secondary bg-accent-lilac p-4 text-text">
      <p className="font-medium">
        Every player has a Round {round} score. Start Round {round + 1}?
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={onAdvance}>Start Round {round + 1}</Button>
        <Button variant="secondary" onClick={onDismiss}>
          Not now
        </Button>
      </div>
    </div>
  );
}

interface RoundProgressProps {
  session: GameSession;
  onSessionChange: (session: GameSession) => void;
}

export default function RoundProgress({ session, onSessionChange }: RoundProgressProps) {
  const { promptDismissals } = useGameSetup();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [dismissedHere, setDismissedHere] = useState<number | null>(null);
  const { advance, failed } = useAdvanceRound(session, (advanced) => {
    onSessionChange(advanced);
    headingRef.current?.focus();
  });
  const { round, id, roster } = session;
  const pending = unscoredPlayers(session).length;
  const dismissed = dismissedHere === round || isPromptDismissed(promptDismissals, id, round);

  function dismiss() {
    dismissPrompt(promptDismissals, id, round);
    setDismissedHere(round);
  }

  return (
    <section aria-labelledby={ROUND_HEADING_ID} className={CARD_SURFACE_CLASSES}>
      <h2 id={ROUND_HEADING_ID} ref={headingRef} tabIndex={-1} className={CARD_HEADING_CLASSES}>
        Round {round}
      </h2>
      <p className="mt-1 text-text-muted">{`${roster.length - pending} of ${playersLabel(roster.length)} scored`}</p>
      {failed && (
        <p role="alert" className="mt-2 text-danger">
          The round could not be advanced. Check that browser storage is available and try again.
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button onClick={advance}>Next Round</Button>
        <span className="text-text-muted">{pendingHint(pending)}</span>
      </div>
      {isRoundFullyScored(session) && !dismissed && (
        <AdvancePrompt round={round} onAdvance={advance} onDismiss={dismiss} />
      )}
    </section>
  );
}
