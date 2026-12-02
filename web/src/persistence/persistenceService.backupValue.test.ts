// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import type { RemoteRecordStore } from "./ports";
import { buildService, GAME_KEY } from "../../tests/support/syncFixture";

const acceptNumbers = (value: unknown): number => {
  if (typeof value !== "number") throw new Error("not a number");
  return value;
};

const remoteAnswering = (answer: unknown): RemoteRecordStore => ({ put: async () => ({}), get: async () => answer });

describe("persistenceService recover with an unusable backend body", () => {
  it.each([
    ["no value", undefined],
    ["a null value", null],
    ["a value that fails accept", "nope"],
  ])("never writes or returns %s", async (_label, answer) => {
    const { service, local } = await buildService(remoteAnswering(answer));

    const result = await service.recover(GAME_KEY, acceptNumbers);

    expect(result.value ?? null).toBeNull();
    expect(local.backing.has(GAME_KEY)).toBe(false);
  });
});
