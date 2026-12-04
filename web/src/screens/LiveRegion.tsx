import { useEffect, useState } from "react";

/**
 * A screen-reader-only polite region that stays mounted. It starts empty and copies the message
 * into its text after mount, so every new message is announced without the user navigating to it.
 */
export default function LiveRegion({ message }: { message: string | null }) {
  const [announced, setAnnounced] = useState("");
  useEffect(() => setAnnounced(message ?? ""), [message]);
  return (
    <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
      {announced}
    </p>
  );
}
