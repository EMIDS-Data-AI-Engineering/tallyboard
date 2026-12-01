import { describe, expect, it } from "vitest";

const rosterModule = "./sessionRoster";
const loadRoster = () => import(/* @vite-ignore */ rosterModule);

describe("sessionRoster", () => {
  it("toggleRosterPlayer adds an absent name", async () => {
    const { toggleRosterPlayer } = await loadRoster();

    expect(toggleRosterPlayer(["Sofia"], "Player One")).toEqual(["Sofia", "Player One"]);
  });

  it("toggleRosterPlayer removes a present name", async () => {
    const { toggleRosterPlayer } = await loadRoster();

    expect(toggleRosterPlayer(["Sofia", "Player One"], "Sofia")).toEqual(["Player One"]);
  });

  it("toggling twice restores the original roster", async () => {
    const { toggleRosterPlayer } = await loadRoster();
    const original = ["Sofia"];

    const toggledTwice = toggleRosterPlayer(toggleRosterPlayer(original, "Player One"), "Player One");

    expect(toggledTwice).toEqual(original);
  });

  it("toggleRosterPlayer leaves the given roster unchanged", async () => {
    const { toggleRosterPlayer } = await loadRoster();
    const original = Object.freeze(["Sofia"]);

    toggleRosterPlayer(original, "Player One");

    expect(original).toEqual(["Sofia"]);
  });

  it("isOnRoster reports membership by name", async () => {
    const { isOnRoster } = await loadRoster();

    expect([isOnRoster(["Sofia"], "Sofia"), isOnRoster(["Sofia"], "Player One")]).toEqual([true, false]);
  });

  it("canConfirmRoster is false for an empty roster and true for one name", async () => {
    const { canConfirmRoster } = await loadRoster();

    expect([canConfirmRoster([]), canConfirmRoster(["Sofia"])]).toEqual([false, true]);
  });
});
