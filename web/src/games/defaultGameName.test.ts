import { describe, expect, it } from "vitest";

const defaultGameNameModule = "./defaultGameName";

async function nameAt(moment: Date): Promise<string> {
  const { defaultGameName } = await import(/* @vite-ignore */ defaultGameNameModule);
  return defaultGameName(moment);
}

describe("defaultGameName", () => {
  it("combines 'Game' with the local date and time", async () => {
    expect(await nameAt(new Date(2026, 10, 23, 14, 35))).toBe("Game 2026-11-23 14:35");
  });

  it("zero pads month, day, hour and minute", async () => {
    expect(await nameAt(new Date(2026, 0, 5, 9, 7))).toBe("Game 2026-01-05 09:07");
  });

  it("shows midnight as 00:00", async () => {
    expect(await nameAt(new Date(2026, 5, 1, 0, 0))).toBe("Game 2026-06-01 00:00");
  });
});
