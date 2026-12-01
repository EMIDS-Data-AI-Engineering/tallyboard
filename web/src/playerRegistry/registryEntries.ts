import { normalisePlayerName, playerNameKey } from "./playerName";

export interface AddOrReuseResult {
  names: string[];
  name: string;
  created: boolean;
}

export function addOrReuseName(names: readonly string[], raw: string): AddOrReuseResult {
  const key = playerNameKey(raw);
  const existing = names.find((stored) => playerNameKey(stored) === key);
  if (existing !== undefined) {
    return { names: [...names], name: existing, created: false };
  }
  const name = normalisePlayerName(raw);
  return { names: [...names, name], name, created: true };
}

/** Replaces the stored spelling `from` with the corrected name; adds it when `from` was never stored. */
export function replaceName(names: readonly string[], from: string, rawTo: string): string[] {
  const fromKey = playerNameKey(from);
  const corrected = normalisePlayerName(rawTo);
  const correctedKey = playerNameKey(corrected);
  const others = names.filter((stored) => playerNameKey(stored) !== fromKey);
  const taken = others.some((stored) => playerNameKey(stored) === correctedKey);
  return taken ? others : [...others, corrected];
}

export function sortNames(names: readonly string[]): string[] {
  return [...names].sort((first, second) => first.localeCompare(second));
}

export function filterNames(names: readonly string[], query: string): string[] {
  const needle = query.toLowerCase();
  return names.filter((name) => name.toLowerCase().includes(needle));
}
