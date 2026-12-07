// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createScriptedRemote, flushPromises } from "../../tests/support/failingStores";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";
import { CREATED_GAME_ID, renderAt, SAMPLE_GAME_ID } from "../../tests/support/routing";
import { sessionWith, undoButton, scoreboardUrl } from "../../tests/support/scoreEntryScreen";
import { typeScore } from "../../tests/support/scoreTable";
import { buildAutoSavingStore } from "../../tests/support/syncFixture";
import { createStoredPlayerRegistry } from "../playerRegistry/storedPlayerRegistry";

afterEach(cleanup);

const keyOf = (id: string) => `tallyboard.game:${id}`;

/** The auto-saving store over a scripted backend, optionally seeded with a game before the screen opens. */
async function openThroughAutoSavingStore(path: string, seed?: ReturnType<typeof sessionWith>, registryPlayers: string[] = []) {
  const backend = createScriptedRemote();
  const { store: sessionStore } = await buildAutoSavingStore(backend.remote);
  if (seed) sessionStore.save(seed);
  await flushPromises();
  const store = createInMemoryLocalStore();
  const registry = createStoredPlayerRegistry(store);
  registryPlayers.forEach((name) => registry.registerPlayer(name));
  await renderAt(path, [], { store, sessionStore });
  return { backend, sessionStore };
}

async function backendCopyAfterAction(backend: ReturnType<typeof createScriptedRemote>, id: string) {
  await flushPromises();
  return backend.records.get(keyOf(id));
}

describe("screens save through the auto-saving store", () => {
  it("creating a game reaches the backend", async () => {
    const { backend } = await openThroughAutoSavingStore("/games/new");

    fireEvent.change(screen.getByLabelText("Session name"), { target: { value: "Friday Rummy" } });
    fireEvent.click(screen.getByRole("button", { name: "Create & add players" }));

    expect(await backendCopyAfterAction(backend, CREATED_GAME_ID)).toMatchObject({ name: "Friday Rummy" });
  });

  it("confirming the roster reaches the backend", async () => {
    const { backend } = await openThroughAutoSavingStore(`/games/${SAMPLE_GAME_ID}/players`, { ...sessionWith(), roster: [] }, ["Sofia"]);

    fireEvent.click(screen.getByRole("button", { name: "Sofia" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm Players" }));

    expect(await backendCopyAfterAction(backend, SAMPLE_GAME_ID)).toMatchObject({ roster: ["Sofia"] });
  });

  it("renaming a player reaches the backend", async () => {
    const { backend } = await openThroughAutoSavingStore(`/games/${SAMPLE_GAME_ID}`, { ...sessionWith(), roster: ["Sofa"] }, ["Sofa"]);

    fireEvent.click(screen.getByRole("button", { name: "Edit name for Sofa" }));
    fireEvent.change(screen.getByRole("textbox", { name: /^New name for/ }), { target: { value: "Sofia" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await backendCopyAfterAction(backend, SAMPLE_GAME_ID)).toMatchObject({ roster: ["Sofia"] });
  });

  it("undoing a score reaches the backend", async () => {
    const { backend } = await openThroughAutoSavingStore(scoreboardUrl, sessionWith());

    typeScore("Sofia", 1, "12");
    await backendCopyAfterAction(backend, SAMPLE_GAME_ID);
    fireEvent.click(undoButton());

    expect(await backendCopyAfterAction(backend, SAMPLE_GAME_ID)).toMatchObject({ scores: [] });
  });
});
