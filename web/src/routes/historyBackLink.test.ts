import { describe, expect, it } from "vitest";

async function backLinkFor(search: string) {
  const loaded = await import(/* @vite-ignore */ backLinkModule);
  return loaded.backLinkFor(search);
}

const backLinkModule = "./historyBackLink";

describe("backLinkFor", () => {
  it("AC3 from=history goes back to Game History", async () => {
    expect(await backLinkFor("?from=history")).toEqual({ label: "Back to Game History", to: "/history" });
  });

  it.each(["", "?from=elsewhere", "?from=", "?other=history"])("AC3 an unknown origin %j falls back to Saved Games", async (search) => {
    expect(await backLinkFor(search)).toEqual({ label: "Back to Saved Games", to: "/games" });
  });

  it("AC3 the list's detail path carries the origin parameter", async () => {
    const { gameHistoryListDetailPath } = await import(/* @vite-ignore */ backLinkModule);

    expect(gameHistoryListDetailPath("game-1")).toBe("/games/game-1/history?from=history");
  });
});
