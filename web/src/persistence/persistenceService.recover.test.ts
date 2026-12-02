// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { createScriptedRemote } from "../../tests/support/failingStores";
import { buildService, GAME_KEY } from "../../tests/support/syncFixture";

const acceptNumbers = (value: unknown): number => {
  if (typeof value !== "number") throw new Error("not a number");
  return value;
};

describe("persistenceService recover", () => {
  it("a valid local copy wins and the backend is never read", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: 99 });
    const { service, local } = await buildService(backend.remote);
    local.write(GAME_KEY, 1);

    const result = await service.recover(GAME_KEY, acceptNumbers);

    expect(result).toMatchObject({ ok: true, value: 1 });
    expect(backend.gets).toEqual([]);
  });

  it("restores the backend copy and writes it locally when the local value is missing", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: 5 });
    const { service, local } = await buildService(backend.remote);

    const result = await service.recover(GAME_KEY, acceptNumbers);

    expect(result).toMatchObject({ value: 5 });
    expect(local.read(GAME_KEY)).toBe(5);
  });

  it("falls back to the backend when the local value is not valid JSON", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: 5 });
    const { service, local } = await buildService(backend.remote);
    local.backing.set(GAME_KEY, "{broken");

    const result = await service.recover(GAME_KEY, acceptNumbers);

    expect(result).toMatchObject({ value: 5 });
    expect(local.read(GAME_KEY)).toBe(5);
  });

  it("falls back to the backend when the local value is rejected by accept", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: 5 });
    const { service, local } = await buildService(backend.remote);
    local.write(GAME_KEY, "not a number");

    const result = await service.recover(GAME_KEY, acceptNumbers);

    expect(result).toMatchObject({ value: 5 });
  });

  it("leaves a corrupt local value untouched when the backend holds no copy", async () => {
    const backend = createScriptedRemote();
    const { service, local } = await buildService(backend.remote);
    local.backing.set(GAME_KEY, "{broken");

    const result = await service.recover(GAME_KEY, acceptNumbers);

    expect(result.value ?? null).toBeNull();
    expect(local.backing.get(GAME_KEY)).toBe("{broken");
  });
});
