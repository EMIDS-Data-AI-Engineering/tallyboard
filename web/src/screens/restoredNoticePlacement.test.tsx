// @vitest-environment happy-dom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createScriptedRemote } from "../../tests/support/failingStores";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { endedGame, GAME_KEY, historyUrl } from "../../tests/support/gameHistoryScreen";
import { gameSummaryUrl } from "../../tests/support/gameSummaryScreen";

afterEach(cleanup);

const FOLLOWING = Node.DOCUMENT_POSITION_FOLLOWING;

async function openRestored(url: string) {
  await openWithAutoSave(url, { backend: createScriptedRemote({ [GAME_KEY]: endedGame() }) });
  return waitFor(() => screen.getByText(/Restored from the backup copy/));
}

function expectBetweenHeadingAndFirstTable(notice: HTMLElement) {
  const heading = screen.getByRole("heading", { level: 1 });
  const table = screen.getAllByRole("table")[0];
  expect(heading.compareDocumentPosition(notice) & FOLLOWING).toBeTruthy();
  expect(notice.compareDocumentPosition(table) & FOLLOWING).toBeTruthy();
}

describe("Restored-from-backup notice placement", () => {
  it("AC1 sits between the heading and the round-by-round table on Game History detail", async () => {
    expectBetweenHeadingAndFirstTable(await openRestored(historyUrl));
  });

  it("AC1 sits between the heading and the final standings on Game Summary", async () => {
    expectBetweenHeadingAndFirstTable(await openRestored(gameSummaryUrl));
  });
});
