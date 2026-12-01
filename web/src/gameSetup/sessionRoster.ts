import { playerNameKey } from "../playerRegistry/playerName";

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
