// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import { openGameAt, scoreboardUrl, undoButton, type SeedScore } from "../../tests/support/scoreEntryScreen";
import { typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

const ONLY_JANE_SCORED: SeedScore[] = [{ player: "Jane Doe", round: 1, points: 4 }];

/** The screen-reader-only polite regions: the ones that announce without being navigated to. */
const announcers = () => screen.queryAllByRole("status").filter((region) => region.classList.contains("sr-only"));
const announcing = (text: RegExp) => announcers().filter((region) => text.test(region.textContent ?? ""));

describe("Announcements reach the screen reader without navigation", () => {
  it("AC3 the Scoreboard keeps an empty polite region mounted before any score event", async () => {
    await openGameAt(scoreboardUrl, { scores: JANE_LEADS });

    const empty = announcers().filter((region) => region.textContent === "");

    expect(empty.length).toBeGreaterThan(0);
    expect(empty[0].getAttribute("aria-live")).toBe("polite");
    expect(empty[0].getAttribute("aria-atomic")).toBe("true");
  });

  it("AC3 a confirmed score is announced by a polite region and not by the visible box", async () => {
    await openGameAt(scoreboardUrl, { scores: ONLY_JANE_SCORED });
    typeScore("Sofia", 1, "12");

    const regions = announcing(/Saved Sofia's Round 1 score: 12\. Total 12\./);

    expect(regions).toHaveLength(1);
    expect(regions[0].getAttribute("aria-live")).toBe("polite");
    expect(screen.getAllByRole("status").filter((region) => /Saved Sofia/.test(region.textContent ?? ""))).toHaveLength(1);
    expect(screen.getAllByText(/Saved Sofia's Round 1 score/).length).toBeGreaterThan(1);
  });

  it("AC3 an undo is announced in the same region that announced the save", async () => {
    await openGameAt(scoreboardUrl, { scores: ONLY_JANE_SCORED });
    typeScore("Sofia", 1, "12");
    const region = announcing(/Saved Sofia/)[0];

    fireEvent.click(undoButton());

    expect(region.isConnected).toBe(true);
    expect(region.textContent).toMatch(/^Undone\. Sofia's Round 1 score was removed\. Total 0\./);
  });

  it("AC3 the resume notice is announced by a polite region while its Dismiss stays", async () => {
    const { default: ResumeNotice } = await import("./ResumeNotice");
    render(<ResumeNotice point={{ kind: "notStarted" }} onDismiss={() => undefined} />);

    expect(announcers()).toHaveLength(1);
    expect(announcers()[0].textContent).not.toBe("");
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeTruthy();
  });

  it("AC3 the results-saved notice is announced by a polite region", async () => {
    const { default: ResultsSavedNotice } = await import("./ResultsSavedNotice");
    render(<ResultsSavedNotice gameName="Friday Rummy" />);

    expect(announcing(/^Results saved\./)).toHaveLength(1);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getAllByText(/Friday Rummy is saved on this device/).length).toBeGreaterThan(1);
  });
});
