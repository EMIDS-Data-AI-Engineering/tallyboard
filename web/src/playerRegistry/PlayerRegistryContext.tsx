import { createContext, useContext, type ReactNode } from "react";
import type { PlayerRegistry } from "./PlayerRegistry";

const PlayerRegistryContext = createContext<PlayerRegistry | null>(null);

interface PlayerRegistryProviderProps {
  registry: PlayerRegistry;
  children: ReactNode;
}

export function PlayerRegistryProvider({ registry, children }: PlayerRegistryProviderProps) {
  return <PlayerRegistryContext.Provider value={registry}>{children}</PlayerRegistryContext.Provider>;
}

export function usePlayerRegistry(): PlayerRegistry {
  const registry = useContext(PlayerRegistryContext);
  if (registry === null) {
    throw new Error("usePlayerRegistry requires a PlayerRegistryProvider; no registry is configured.");
  }
  return registry;
}
