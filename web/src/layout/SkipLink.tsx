import type { MouseEvent } from "react";
import { FOCUS_RING_CLASSES } from "../components/focusRing";

export const MAIN_CONTENT_ID = "main-content";

const SKIP_LINK_CLASSES = `sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:font-semibold focus:text-text focus:outline-2 focus:outline-offset-2 focus:outline-focus ${FOCUS_RING_CLASSES}`;

function focusMainContent(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  document.getElementById(MAIN_CONTENT_ID)?.focus();
}

export default function SkipLink() {
  return (
    <a href={`#${MAIN_CONTENT_ID}`} className={SKIP_LINK_CLASSES} onClick={focusMainContent}>
      Skip to main content
    </a>
  );
}
