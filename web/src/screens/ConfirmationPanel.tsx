import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "../components/Button";

export interface ConfirmationPanelProps {
  titleId: string;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  children: ReactNode;
}

/** Inline decision panel; takes focus on its confirm button when it appears so the decision is announced. */
export default function ConfirmationPanel({ titleId, title, confirmLabel, onConfirm, onCancel, children }: ConfirmationPanelProps) {
  const confirmButton = useRef<HTMLButtonElement>(null);
  useEffect(() => confirmButton.current?.focus(), []);
  return (
    <div role="alert" aria-labelledby={titleId} className="mt-6 rounded-md border-2 border-primary bg-surface p-4">
      <p id={titleId} className="font-bold text-text">
        {title}
      </p>
      <p className="mt-2 text-text">{children}</p>
      <div className="mt-4 flex gap-4">
        <Button ref={confirmButton} className="min-h-11" onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button variant="secondary" className="min-h-11" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
