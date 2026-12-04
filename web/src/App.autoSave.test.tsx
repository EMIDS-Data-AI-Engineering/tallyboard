// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sessionWith, scoreboardUrl } from "../tests/support/scoreEntryScreen";
import { typeScore } from "../tests/support/scoreTable";

const appModule = "./App";
const GAME_KEY = "tallyboard.game:game-1";

beforeEach(() => {
  window.localStorage.clear();
  vi.resetModules();
});
afterEach(cleanup);

/** Loads the app fresh at a URL, as a newly opened tab would. */
async function openTab(url: string) {
  vi.resetModules();
  window.history.pushState({}, "", url);
  const { default: App } = await import(/* @vite-ignore */ appModule);
  return render(<App />);
}

describe("App auto-save across a closed tab", () => {
  it("a game saved before the tab closed is listed in Saved Games after reopening and opens with all scores", async () => {
    window.localStorage.setItem(GAME_KEY, JSON.stringify(sessionWith([{ player: "Jane Doe", round: 1, points: 4 }])));
    const firstTab = await openTab(scoreboardUrl);
    typeScore("Sofia", 1, "10");
    firstTab.unmount();

    await openTab("/games");
    fireEvent.click(screen.getByRole("button", { name: /Friday Rummy/ }));
    fireEvent.click(screen.getByRole("link", { name: "Resume" }));

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(GAME_KEY) as string).scores).toHaveLength(2);
    expect(screen.getAllByText("10").length).toBeGreaterThan(0);
    expect(screen.getAllByText("4").length).toBeGreaterThan(0);
  });
});
