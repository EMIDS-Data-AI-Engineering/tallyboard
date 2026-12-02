// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { endGameFromScoreboard, JANE_LEADS } from "../../tests/support/gameSummaryScreen";

afterEach(cleanup);

describe("Game Summary focus", () => {
  it("AC1 moves focus to the Final standings heading on arrival from End Game", async () => {
    await endGameFromScoreboard({ scores: JANE_LEADS });

    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Final standings" }));
  });
});
