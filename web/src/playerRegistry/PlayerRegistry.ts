export interface RegisteredPlayer {
  name: string;
}

export interface Registration {
  player: RegisteredPlayer;
  /** False when a name differing only in casing was already stored and was reused. */
  created: boolean;
}

export interface PlayerRegistry {
  listPlayers(): RegisteredPlayer[];
  registerPlayer(rawName: string): Registration;
  /** Corrects a stored spelling; registers the corrected name when the old one was never stored. */
  renamePlayer(from: string, rawTo: string): void;
}
