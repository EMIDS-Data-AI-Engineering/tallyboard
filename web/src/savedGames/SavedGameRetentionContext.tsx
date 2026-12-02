import { createContext, useContext, type ReactNode } from "react";
import type { SavedGameRetention } from "./SavedGameRetention";

const SavedGameRetentionContext = createContext<SavedGameRetention | null>(null);

interface SavedGameRetentionProviderProps {
  retention: SavedGameRetention;
  children: ReactNode;
}

export function SavedGameRetentionProvider({ retention, children }: SavedGameRetentionProviderProps) {
  return <SavedGameRetentionContext.Provider value={retention}>{children}</SavedGameRetentionContext.Provider>;
}

export function useSavedGameRetention(): SavedGameRetention {
  const retention = useContext(SavedGameRetentionContext);
  if (retention === null) {
    throw new Error("useSavedGameRetention requires a SavedGameRetentionProvider; no retention is configured.");
  }
  return retention;
}
