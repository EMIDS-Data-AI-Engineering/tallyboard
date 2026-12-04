import { Button } from "../components/Button";
import type { ResumePoint } from "../games/resumePoint";
import { Announce } from "../layout/Announcer";
import {
  DISMISS_LABEL,
  RESUME_NOT_STARTED_MESSAGE,
  resumeRoundCompleteMessage,
  resumeRoundPartialMessage,
} from "./GameNotices";

function resumeMessage(point: ResumePoint): string | null {
  if (point.kind === "complete") return resumeRoundCompleteMessage(point.round);
  if (point.kind === "partial") return resumeRoundPartialMessage(point.round, point.unscoredPlayers);
  if (point.kind === "notStarted") return RESUME_NOT_STARTED_MESSAGE;
  return null;
}

interface ResumeNoticeProps {
  point: ResumePoint;
  onDismiss: () => void;
}

export default function ResumeNotice({ point, onDismiss }: ResumeNoticeProps) {
  const message = resumeMessage(point);
  if (message === null) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border-2 border-secondary bg-accent-lilac p-4 text-text">
      <Announce message={message} />
      <p>{message}</p>
      <Button variant="secondary" className="min-h-11" onClick={onDismiss}>
        {DISMISS_LABEL}
      </Button>
    </div>
  );
}
