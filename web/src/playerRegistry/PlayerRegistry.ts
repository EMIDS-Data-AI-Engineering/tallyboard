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
}
