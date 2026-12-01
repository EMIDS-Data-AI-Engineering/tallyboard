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

export class PlayerNotOnRosterError extends Error {
  constructor(name: string) {
    super(`${name} is not on the roster.`);
    this.name = "PlayerNotOnRosterError";
  }
}

/** Corrects one player's name in place. Throws on a blank name, a name another player has, or an unknown player. */
export function renameRosterPlayer(roster: SessionRoster, from: string, rawTo: string): SessionRoster {
  if (!isOnRoster(roster, from)) {
    throw new PlayerNotOnRosterError(from);
  }
  const corrected = normalisePlayerName(rawTo);
  const key = playerNameKey(corrected);
  const clashes = roster.some((member) => member !== from && playerNameKey(member) === key);
  if (clashes) {
    throw new DuplicatePlayerNameError(corrected);
  }
  return roster.map((member) => (member === from ? corrected : member));
}
