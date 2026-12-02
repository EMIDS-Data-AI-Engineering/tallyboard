import { useId } from "react";
import { CARD_SURFACE_CLASSES } from "../components/cardSurface";

interface EditRoundBannerProps {
  player: string;
  round: number;
}

/** Tells the scorekeeper the score being entered replaces one from an earlier round. */
export default function EditRoundBanner({ player, round }: EditRoundBannerProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={CARD_SURFACE_CLASSES}>
      <h2 id={headingId} className="font-heading text-4xl font-bold text-text">
        Edit Round {round} score
      </h2>
      <p className="mt-1 text-text-muted">This replaces {player}'s Round {round} score</p>
    </section>
  );
}
