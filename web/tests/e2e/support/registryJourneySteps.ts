import { screen, within } from "@testing-library/react";

export const REGISTRY_KEY = "tallyboard.player-registry.v1";

export function storedRegistryNames(): string[] {
  return JSON.parse(window.localStorage.getItem(REGISTRY_KEY) ?? "[]");
}

const registeredPlayersRegion = () => screen.findByRole("region", { name: "Registered players" });

/** The names listed on the Player Registry screen. */
export async function listedRegistryNames(): Promise<string[]> {
  const region = await registeredPlayersRegion();
  return within(region).getAllByRole("listitem").map((item) => item.textContent ?? "");
}

/** The names offered as tappable returning players on Add Players. */
export async function offeredReturningPlayers(): Promise<string[]> {
  const region = await registeredPlayersRegion();
  return within(region).getAllByRole("button").map((button) => button.textContent?.replace(/✓/, "").trim() ?? "");
}

export const rosterNotice = (message: string) => screen.findByText(message);
