import { useState } from "react";

export interface DeleteConfirmationOptions {
  /** Returns false when the deletion could not be saved. */
  onDelete: () => boolean;
}

/** State of the delete decision: whether its panel is open and whether the last deletion failed. */
export function useDeleteConfirmation({ onDelete }: DeleteConfirmationOptions) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  function confirm() {
    setOpen(false);
    setFailed(!onDelete());
  }

  return {
    open,
    failed,
    request: () => {
      setFailed(false);
      setOpen(true);
    },
    close: () => setOpen(false),
    confirm,
  };
}
