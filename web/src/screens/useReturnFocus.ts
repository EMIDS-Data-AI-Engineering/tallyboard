import { useEffect, useRef, type RefObject } from "react";

/** Moves focus to `target` once `panelOpen` turns false after `request()` was called. Returns `request`. */
export function useReturnFocus(panelOpen: boolean, target: RefObject<HTMLElement | null>): () => void {
  const requested = useRef(false);
  useEffect(() => {
    if (panelOpen || !requested.current) return;
    requested.current = false;
    target.current?.focus();
  }, [panelOpen, target]);
  return () => {
    requested.current = true;
  };
}
