import { useEffect, useRef, type FocusEvent } from "react";
import { remainingUndoTime, type ScoreChange } from "../games/ScoreChange";
import { useGameSetup } from "../games/GameSetupContext";

/**
 * Closes the undo window when its time is up. The countdown pauses while focus is
 * inside the notice and resumes with the time that was left when focus leaves.
 */
export function useUndoWindow(change: ScoreChange, active: boolean, onExpire: () => void) {
  const { clock } = useGameSetup();
  const timeLeft = useRef(remainingUndoTime(change, clock()));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const startedAt = useRef(0);
  const expire = useRef(onExpire);
  expire.current = onExpire;

  function stop() {
    clearTimeout(timer.current);
    timer.current = undefined;
  }

  function start() {
    stop();
    startedAt.current = Date.now();
    timer.current = setTimeout(() => expire.current(), timeLeft.current);
  }

  function pause() {
    if (timer.current === undefined) return;
    stop();
    timeLeft.current = Math.max(0, timeLeft.current - (Date.now() - startedAt.current));
  }

  useEffect(() => {
    if (!active) return undefined;
    start();
    return stop;
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    onFocus: pause,
    onBlur: (event: FocusEvent<HTMLElement>) => {
      const stillInside = event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget);
      if (active && !stillInside) start();
    },
  };
}
