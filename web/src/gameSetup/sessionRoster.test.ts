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

describe("renameRosterPlayer", () => {
  it("corrects the name in place and keeps the player's position", async () => {
    const { renameRosterPlayer } = await loadRoster();

    expect(renameRosterPlayer(["Sofia", "Jane Dow", "Player One"], "Jane Dow", "Jane Doe")).toEqual([
      "Sofia",
      "Jane Doe",
      "Player One",
    ]);
  });

  it("normalises whitespace in the corrected name", async () => {
    const { renameRosterPlayer } = await loadRoster();

    expect(renameRosterPlayer(["Sofa"], "Sofa", "  Sofia   Q ")).toEqual(["Sofia Q"]);
  });

  it("allows a change of casing only", async () => {
    const { renameRosterPlayer } = await loadRoster();

    expect(renameRosterPlayer(["sofia", "Player One"], "sofia", "Sofia")).toEqual(["Sofia", "Player One"]);
  });

  it("treats an unchanged name as a no-op", async () => {
    const { renameRosterPlayer } = await loadRoster();

    expect(renameRosterPlayer(["Sofia"], "Sofia", "Sofia")).toEqual(["Sofia"]);
  });

  it("refuses a blank name", async () => {
    const { renameRosterPlayer } = await loadRoster();

    expect(() => renameRosterPlayer(["Sofia"], "Sofia", "   ")).toThrowError(
      expect.objectContaining({ name: "InvalidPlayerNameError" }),
    );
  });

  it("refuses a name another player already has, ignoring case", async () => {
    const { renameRosterPlayer } = await loadRoster();

    expect(() => renameRosterPlayer(["Sofia", "Player One"], "Player One", "SOFIA")).toThrowError(
      expect.objectContaining({ name: "DuplicatePlayerNameError" }),
    );
  });

  it("refuses an original name that is not on the roster", async () => {
    const { renameRosterPlayer } = await loadRoster();

    expect(() => renameRosterPlayer(["Sofia"], "Nobody", "Somebody")).toThrowError(
      expect.not.objectContaining({ name: "TypeError" }),
    );
  });

  it("leaves the original roster untouched", async () => {
    const { renameRosterPlayer } = await loadRoster();
    const roster = Object.freeze(["Sofa"]);

    expect(renameRosterPlayer(roster, "Sofa", "Sofia")).toEqual(["Sofia"]);
    expect(roster).toEqual(["Sofa"]);
  });
});
