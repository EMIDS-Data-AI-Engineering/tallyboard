import { defaultGameName } from "./defaultGameName";

export const MAXIMUM_GAME_NAME_LENGTH = 60;

export type GameNameResolution = { ok: true; name: string } | { ok: false; reason: string };

export function resolveGameName(raw: string, now: Date): GameNameResolution {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return { ok: true, name: defaultGameName(now) };
  }
  if (trimmed.length > MAXIMUM_GAME_NAME_LENGTH) {
    return { ok: false, reason: `Use ${MAXIMUM_GAME_NAME_LENGTH} characters or fewer for the session name.` };
  }
  return { ok: true, name: trimmed };
}
