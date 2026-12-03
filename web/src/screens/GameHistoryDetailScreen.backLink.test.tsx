// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { endedGame, historyUrl } from "../../tests/support/gameHistoryScreen";

afterEach(cleanup);

const open = (url: string) => openWithAutoSave(url, { seed: [endedGame()] });

describe("Game History Detail Back link", () => {
  it("AC3 opened from Game History, the Back link reads 'Back to Game History' and returns to /history", async () => {
    const { router } = await open(`${historyUrl}?from=history`);

    const back = screen.getByRole("link", { name: "Back to Game History" });
    expect(back.getAttribute("href")).toBe("/history");
    fireEvent.click(back);

    expect(router.state.location.pathname).toBe("/history");
  });
});
