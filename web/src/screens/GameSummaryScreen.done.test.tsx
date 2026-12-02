// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { finalStandingsRegion, JANE_LEADS, openGameSummary } from "../../tests/support/gameSummaryScreen";

afterEach(cleanup);

const doneLink = () => screen.getByRole("link", { name: "Done" });
const follows = (earlier: Element, later: Element) => Boolean(earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("Game Summary Done", () => {
  it("AC3 tapping Done goes to the Home screen", async () => {
    const { router } = await openGameSummary({ scores: JANE_LEADS });

    fireEvent.click(doneLink());

    expect(router.state.location.pathname).toBe("/");
    expect(screen.getByRole("heading", { level: 1, name: "Home" })).toBeTruthy();
  });

  it("AC3 Done writes nothing", async () => {
    const { saveAttempts } = await openGameSummary({ scores: JANE_LEADS });

    fireEvent.click(doneLink());

    expect(screen.getByRole("heading", { level: 1, name: "Home" })).toBeTruthy();
    expect(saveAttempts).toEqual([]);
  });

  it("AC3 Done is a tall tap target", async () => {
    await openGameSummary({ scores: JANE_LEADS });

    expect(doneLink().className).toContain("min-h-11");
  });

  it("AC3 Done comes right after the Final standings card, before the round-by-round table", async () => {
    await openGameSummary({ scores: JANE_LEADS });

    expect(follows(finalStandingsRegion(), doneLink())).toBe(true);
    expect(follows(doneLink(), screen.getByRole("region", { name: /cumulative standings table/i }))).toBe(true);
  });
});
