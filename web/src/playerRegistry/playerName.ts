export class InvalidPlayerNameError extends Error {
  constructor() {
    super("Enter a player name.");
    this.name = "InvalidPlayerNameError";
  }
}

export function normalisePlayerName(raw: string): string {
  const name = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (name === "") {
    throw new InvalidPlayerNameError();
  }
  return name;
}

/** Case-insensitive duplicate key. Plain toLowerCase: it does not fold the German sharp s to ss. */
export function playerNameKey(raw: string): string {
  return normalisePlayerName(raw).toLowerCase();
}
