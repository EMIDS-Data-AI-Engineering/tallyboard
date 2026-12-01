import { describe, expect, it } from "vitest";

const rosterModule = "./sessionRoster";
const loadRoster = () => import(/* @vite-ignore */ rosterModule);

describe("session roster", () => {
  it("toggleRosterPlayer adds an absent name", async () => {
    const { toggleRosterPlayer } = await loadRoster();

    expect(toggleRosterPlayer(["Sofia"], "Player One")).toEqual(["Sofia", "Player One"]);
  });

  it("toggleRosterPlayer removes a present name", async () => {
    const { toggleRosterPlayer } = await loadRoster();

    expect(toggleRosterPlayer(["Sofia", "Player One"], "Sofia")).toEqual(["Player One"]);
  });

  it("toggling the same name twice restores the roster", async () => {
    const { toggleRosterPlayer } = await loadRoster();
    const roster = ["Sofia"];

    expect(toggleRosterPlayer(toggleRosterPlayer(roster, "Player One"), "Player One")).toEqual(roster);
  });

  it("toggleRosterPlayer leaves the original roster untouched", async () => {
    const { toggleRosterPlayer } = await loadRoster();
    const roster = Object.freeze(["Sofia"]);

    expect(() => toggleRosterPlayer(roster, "Player One")).not.toThrow();
    expect(roster).toEqual(["Sofia"]);
  });

  it("isOnRoster reports presence by name", async () => {
    const { isOnRoster } = await loadRoster();

    expect(isOnRoster(["Sofia"], "Sofia")).toBe(true);
    expect(isOnRoster(["Sofia"], "Player One")).toBe(false);
  });

  it("canConfirmRoster is false for an empty roster and true for one name", async () => {
    const { canConfirmRoster } = await loadRoster();

    expect(canConfirmRoster([])).toBe(false);
    expect(canConfirmRoster(["Sofia"])).toBe(true);
  });

  it("AC1 addRosterPlayer appends a new name to the roster", async () => {
    const { addRosterPlayer } = await loadRoster();

    expect(addRosterPlayer(["Sofia"], "Jane Doe")).toEqual(["Sofia", "Jane Doe"]);
  });

  it("AC4 addRosterPlayer ignores a name already on the roster in different casing", async () => {
    const { addRosterPlayer } = await loadRoster();

    expect(addRosterPlayer(["Sofia"], "SOFIA")).toEqual(["Sofia"]);
  });
});
