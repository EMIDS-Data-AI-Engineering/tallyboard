import { normalisePlayerName, playerNameKey } from "../playerRegistry/playerName";

export type SessionRoster = readonly string[];

const MINIMUM_PLAYERS_TO_CONFIRM = 1;

export function isOnRoster(roster: SessionRoster, name: string): boolean {
  return roster.includes(name);
}

export function toggleRosterPlayer(roster: SessionRoster, name: string): SessionRoster {
  return isOnRoster(roster, name) ? roster.filter((member) => member !== name) : [...roster, name];
}

export function canConfirmRoster(roster: SessionRoster): boolean {
  return roster.length >= MINIMUM_PLAYERS_TO_CONFIRM;
}

export function addRosterPlayer(roster: SessionRoster, name: string): SessionRoster {
  const key = playerNameKey(name);
  return roster.some((member) => playerNameKey(member) === key) ? roster : [...roster, name];
}

export class DuplicatePlayerNameError extends Error {
  constructor(name: string) {
    super(`${name} is already on the roster.`);
    this.name = "DuplicatePlayerNameError";
  }
}

export class UnknownRosterPlayerError extends Error {
  constructor(name: string) {
    super(`${name} is not on the roster.`);
    this.name = "UnknownRosterPlayerError";
  }
}

/** Corrects one player's name in place. Throws for a blank name, a duplicate of another player, or an unknown player. */
export function renameRosterPlayer(roster: SessionRoster, from: string, rawTo: string): SessionRoster {
  const to = normalisePlayerName(rawTo);
  if (!isOnRoster(roster, from)) {
    throw new UnknownRosterPlayerError(from);
  }
  const key = playerNameKey(to);
  if (roster.some((member) => member !== from && playerNameKey(member) === key)) {
    throw new DuplicatePlayerNameError(to);
  }
  return roster.map((member) => (member === from ? to : member));
}
