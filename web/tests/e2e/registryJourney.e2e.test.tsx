// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { closeBrowser, openApp, startWithEmptyBrowser } from "./support/browserSession";
import { addNewPlayer, confirmPlayers, createGame, createGameWithPlayers } from "./support/gameJourneySteps";
import { listedRegistryNames, offeredReturningPlayers, rosterNotice, storedRegistryNames } from "./support/registryJourneySteps";

beforeEach(startWithEmptyBrowser);

describe("Derek joining games through the player registry", () => {
  it("a player added inline is reused for a case and whitespace variant with one registry entry", async () => {
    const firstVisit = await openApp("/games/new");
    await createGameWithPlayers("First game", ["Derek"]);
    expect(storedRegistryNames()).toEqual(["Derek"]);

    closeBrowser(firstVisit);
    await openApp("/games/new");
    await createGame("Second game");
    addNewPlayer(" DEREK ");

    await rosterNotice("Derek is on the session roster.");
    await confirmPlayers();
    expect(storedRegistryNames()).toEqual(["Derek"]);
  });

  it("an inline-added player survives a browser close on the registry and on Add Players for a new game", async () => {
    const firstVisit = await openApp("/games/new");
    await createGameWithPlayers("First game", ["Derek"]);

    closeBrowser(firstVisit);
    const secondVisit = await openApp("/players");
    expect(await listedRegistryNames()).toEqual(["Derek"]);

    closeBrowser(secondVisit);
    await openApp("/games/new");
    await createGame("Next game");
    expect(await offeredReturningPlayers()).toEqual(["Derek"]);
  });
});
