import { describe, expect, it } from "vitest";

const defaultGameNameModule = "./defaultGameName";

async function nameFor(date: Date): Promise<string> {
  const { defaultGameName } = await import(/* @vite-ignore */ defaultGameNameModule);
  return defaultGameName(date);
}

describe("defaultGameName", () => {
  it("combines 'Game' with the local date and time", async () => {
    expect(await nameFor(new Date(2026, 11, 1, 14, 30))).toBe("Game 2026-12-01 14:30");
  });

  it("zero-pads month, day, hour and minute", async () => {
    expect(await nameFor(new Date(2026, 0, 5, 4, 7))).toBe("Game 2026-01-05 04:07");
  });

  it("shows midnight as 00:00", async () => {
    expect(await nameFor(new Date(2026, 11, 1, 0, 0))).toBe("Game 2026-12-01 00:00");
  });
});
