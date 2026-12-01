import { useState, type FormEvent } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { CARD_HEADING_CLASSES } from "../components/cardHeading";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";
import { PersistenceError } from "../persistence/persistenceError";
import { InvalidPlayerNameError } from "../playerRegistry/playerName";

export interface Notice {
  title: string;
  message: string;
}

interface PlayerNameFormProps {
  heading: string;
  hint: string;
  submitLabel: string;
  submitAriaLabel?: string;
  placeholder?: string;
  /** Receives the raw typed value; may throw InvalidPlayerNameError or PersistenceError. */
  onSubmitName: (rawName: string) => Notice;
}

const HEADING_ID = "add-player-heading";
const LABEL_ID = "add-player-label";
const HINT_ID = "add-player-hint";
const ERROR_ID = "add-player-error";
const SAVE_FAILED_MESSAGE = "The player could not be saved. Check that browser storage is available and try again.";
const NOTICE_CLASSES = "rounded-md border border-primary bg-accent-pink p-3 text-text";

function describeFailure(failure: unknown): string {
  if (failure instanceof InvalidPlayerNameError) {
    return failure.message;
  }
  if (failure instanceof PersistenceError) {
    return SAVE_FAILED_MESSAGE;
  }
  throw failure;
}

function NoticeRegion({ notice }: { notice: Notice | null }) {
  return (
    <div role="status" aria-live="polite" className={notice ? NOTICE_CLASSES : undefined}>
      {notice && (
        <>
          <strong className="block">{notice.title}</strong>
          <p>{notice.message}</p>
        </>
      )}
    </div>
  );
}

export default function PlayerNameForm({
  heading,
  hint,
  submitLabel,
  submitAriaLabel,
  placeholder = "e.g. Sofia",
  onSubmitName,
}: PlayerNameFormProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    try {
      setNotice(onSubmitName(value));
      setValue("");
    } catch (failure) {
      setError(describeFailure(failure));
    }
  }

  const describedBy = error === null ? HINT_ID : `${HINT_ID} ${ERROR_ID}`;

  return (
    <form onSubmit={submit} className={`flex flex-col gap-5 ${CARD_SURFACE_CLASSES}`}>
      <h2 id={HEADING_ID} className={CARD_HEADING_CLASSES}>
        {heading}
      </h2>
      <Input
        id="add-player-name"
        labelId={LABEL_ID}
        label={
          <>
            Player name <span aria-hidden="true" className="text-danger">*</span>
          </>
        }
        value={value}
        placeholder={placeholder}
        aria-required="true"
        aria-labelledby={`${HEADING_ID} ${LABEL_ID}`}
        aria-describedby={describedBy}
        onValueChange={setValue}
      />
      <span id={HINT_ID} className="text-sm text-text-muted">
        {hint}
      </span>
      {error !== null && (
        <p id={ERROR_ID} role="alert" className="text-danger">
          {error}
        </p>
      )}
      <NoticeRegion notice={notice} />
      <Button type="submit" className="self-start" aria-label={submitAriaLabel}>
        {submitLabel}
      </Button>
    </form>
  );
}
