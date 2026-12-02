import { FIRST_ROUND } from "../games/GameSession";

function scoreCountLabel(count: number): string {
  return `${count} ${count === 1 ? "score" : "scores"}`;
}

function playersLabel(roster: readonly string[]): string {
  return roster.length === 1 ? "The player stays" : "All players stay";
}

/** What resetting the game does, in words the scorekeeper confirms. */
export function resetConsequenceText(scoreCount: number, roster: readonly string[]): string {
  return (
    `This removes ${scoreCountLabel(scoreCount)} and returns the game to Round ${FIRST_ROUND}. ` +
    `${playersLabel(roster)} in the game. This cannot be undone.`
  );
}
