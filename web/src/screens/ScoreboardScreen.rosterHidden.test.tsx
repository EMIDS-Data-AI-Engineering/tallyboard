// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { renderAt } from "../../tests/support/routing";
import { scoreboardUrl } from "../../tests/support/scoreEntryScreen";
import { openScoreboard, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

const confirmedPlayers = () => screen.queryByRole("heading", { name: /confirmed players/i });
const editNameButtons = () => screen.queryAllByRole("button", { name: /^edit name for/i });

describe("Scoreboard Confirmed players", () => {
  it("AC10 before the first score Confirmed players shows with Edit name buttons", async () => {
    await openScoreboard();

    expect(screen.getByRole("table")).toBeTruthy();
    expect(confirmedPlayers()).not.toBeNull();
    expect(editNameButtons()).toHaveLength(2);
  });

  it("AC10 after the first score Confirmed players and renaming are hidden while the game name and player count stay visible", async () => {
    await openScoreboard();

    typeScore("Sofia", 1, "4");

    expect(confirmedPlayers()).toBeNull();
    expect(editNameButtons()).toHaveLength(0);
    expect(screen.getByText("Friday Rummy")).toBeTruthy();
    expect(screen.getByText(/2 players/)).toBeTruthy();
  });

  it("AC10 after reopening a scored game Confirmed players stays hidden", async () => {
    const first = await openScoreboard();
    typeScore("Sofia", 1, "4");
    cleanup();

    await renderAt(scoreboardUrl, [], { store: createInMemoryLocalStore(), sessionStore: first.sessionStore });

    expect(screen.getByRole("table")).toBeTruthy();
    expect(confirmedPlayers()).toBeNull();
    expect(screen.getByText(/2 players/)).toBeTruthy();
  });
});
