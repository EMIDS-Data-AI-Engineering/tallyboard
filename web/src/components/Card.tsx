import { useId } from "react";
import type { ReactNode } from "react";
import { CARD_HEADING_CLASSES } from "./cardHeading";
import { CARD_SURFACE_CLASSES } from "./cardSurface";

export interface CardProps {
  title?: string;
  children: ReactNode;
}

export function Card({ title, children }: CardProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={title ? titleId : undefined}
      className={`${CARD_SURFACE_CLASSES} text-text`}
    >
      {title && (
        <h2 id={titleId} className={`mb-2 ${CARD_HEADING_CLASSES}`}>
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}
