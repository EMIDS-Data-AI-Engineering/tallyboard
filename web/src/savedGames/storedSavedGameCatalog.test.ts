// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { sessionWith } from "../../tests/support/scoreEntryScreen";
import { createInMemoryLocalStore } from "../../tests/support/inMemoryLocalStore";

const catalogModule = "./storedSavedGameCatalog";

async function catalogOver(local: ReturnType<typeof createInMemoryLocalStore>) {
  const { createStoredSavedGameCatalog } = await import(/* @vite-ignore */ catalogModule);
  return createStoredSavedGameCatalog(local);
}

describe("storedSavedGameCatalog", () => {
  it("lists every tallyboard.game: key, applies legacy defaults and shows a corrupt entry as unreadable", async () => {
    const local = createInMemoryLocalStore();
    const { completedAt, round, ...legacy } = sessionWith();
    local.write("tallyboard.game:old", { ...legacy, id: "old", createdAt: "2025-12-01T10:00:00.000Z" });
    local.write("tallyboard.game:new", { ...sessionWith(), id: "new", createdAt: "2026-01-05T09:07:00.000Z" });
    local.write("tallyboard.game:bad", { id: "bad", roster: [1] });
    local.write("tallyboard.players", ["Sofia"]);

    const catalog = await catalogOver(local);
    const rows = catalog.listSavedGames();

    const readableIds = rows.map((row: { id: string }) => row.id).filter((id: string) => id !== "bad");
    expect(readableIds).toEqual(["new", "old"]);
    expect(rows.find((row: { id: string }) => row.id === "old")).toMatchObject({ name: "Friday Rummy" });
    expect(rows.find((row: { id: string }) => row.id === "bad").name).toBeUndefined();
    expect(catalog.countSavedGames()).toBe(3);
  });

  it("lists nothing for an empty store", async () => {
    const catalog = await catalogOver(createInMemoryLocalStore());

    expect(catalog.listSavedGames()).toEqual([]);
    expect(catalog.countSavedGames()).toBe(0);
  });
});

