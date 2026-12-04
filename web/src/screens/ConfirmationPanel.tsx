import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "../components/Button";

export interface ConfirmationPanelProps {
  titleId: string;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Which button takes focus when the panel appears; defaults to confirm. */
  initialFocus?: "confirm" | "cancel";
  children: ReactNode;
}

/** Inline decision panel; takes focus on its confirm button (or Cancel) when it appears so the decision is announced. */
export default function ConfirmationPanel({ titleId, title, confirmLabel, onConfirm, onCancel, initialFocus = "confirm", children }: ConfirmationPanelProps) {
  const confirmButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  useEffect(() => (initialFocus === "cancel" ? cancelButton : confirmButton).current?.focus(), []);
  function cancelOnEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") onCancel();
  }
  return (
    <div role="alert" aria-labelledby={titleId} onKeyDown={cancelOnEscape} className="mt-6 rounded-md border-2 border-primary bg-surface p-4">
      <p id={titleId} className="font-bold text-text">
        {title}
      </p>
      <p className="mt-2 text-text">{children}</p>
      <div className="mt-4 flex gap-4">
        <Button ref={confirmButton} className="min-h-11" onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button ref={cancelButton} variant="secondary" className="min-h-11" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
