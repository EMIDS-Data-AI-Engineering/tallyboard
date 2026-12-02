import { useId } from "react";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";

export default function RoundBanner({ round }: { round: number }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={CARD_SURFACE_CLASSES}>
      <h2 id={headingId} className="font-heading text-4xl font-bold text-text">
        Round {round}
      </h2>
      <p className="mt-1 text-text-muted">Scores you enter are saved to Round {round}</p>
    </section>
  );
}
