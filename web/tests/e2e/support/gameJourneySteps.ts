import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { expect } from "vitest";
import { typeIntoTarget } from "../../support/scoreEntryScreen";

export const GAME_KEY_PREFIX = "tallyboard.game:";

export type RoundPoints = Record<string, number>;

export const findScoreboard = () => screen.findByRole("heading", { level: 1, name: "Scoreboard" });

export async function createGame(sessionName: string) {
  fireEvent.change(await screen.findByLabelText("Session name"), { target: { value: sessionName } });
  fireEvent.click(screen.getByRole("button", { name: /create & add players/i }));
  await screen.findByRole("heading", { level: 1, name: "Add Players" });
}

export function addNewPlayer(name: string) {
  fireEvent.change(screen.getByRole("textbox", { name: /player name/i }), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Add new player to session" }));
}

export async function confirmPlayers() {
  fireEvent.click(screen.getByRole("button", { name: "Confirm Players" }));
  await findScoreboard();
}

export async function createGameWithPlayers(sessionName: string, players: string[]) {
  await createGame(sessionName);
  players.forEach(addNewPlayer);
  await confirmPlayers();
}

/** Enters one player's points from the Scoreboard and returns to it. */
async function scorePlayer(player: string, points: number) {
  fireEvent.click(await screen.findByRole("link", { name: new RegExp(`^Enter score for ${player}, total `) }));
  await screen.findByRole("heading", { level: 1, name: /score entry/i });
  typeIntoTarget(points);
  await findScoreboard();
}

export async function scoreRound(roundPoints: RoundPoints) {
  for (const [player, points] of Object.entries(roundPoints)) await scorePlayer(player, points);
}

export async function startNextRound(round: number) {
  fireEvent.click(await screen.findByRole("button", { name: `Start Round ${round}` }));
}

export async function expectTotals(totals: RoundPoints) {
  for (const [player, total] of Object.entries(totals)) {
    await screen.findByRole("link", { name: new RegExp(`^Enter score for ${player}, total ${total}\\b`) });
  }
}

export async function expectSavedStatus() {
  await waitFor(() => expect(screen.getAllByText(/^Saved\b/).length).toBeGreaterThan(0));
}

export function storedGameKeys(): string[] {
  return Object.keys(window.localStorage).filter((key) => key.startsWith(GAME_KEY_PREFIX));
}

export function storedGame() {
  const [key] = storedGameKeys();
  return JSON.parse(window.localStorage.getItem(key) as string);
}

export const openEndGameConfirmation = () => fireEvent.click(screen.getByRole("button", { name: "End Game" }));
export const endGameConfirmation = () => screen.queryByText("End this game?");

export function cancelEndGame() {
  openEndGameConfirmation();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
}

export async function confirmEndGame() {
  openEndGameConfirmation();
  fireEvent.click(screen.getByRole("button", { name: "End game" }));
  await screen.findByRole("heading", { level: 1, name: "Game Summary" });
}

/** From the Saved Games list: opens the named game's options and follows Resume. */
export async function resumeFromSavedGames(gameName: string) {
  fireEvent.click(await screen.findByRole("button", { name: gameName }));
  fireEvent.click(screen.getByRole("link", { name: "Resume" }));
  await findScoreboard();
}

export const finalStandingRows = (region: HTMLElement) =>
  within(region)
    .getAllByRole("row")
    .slice(1)
    .map((row) => row.textContent ?? "");
