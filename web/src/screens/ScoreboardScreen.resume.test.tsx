// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import { createScriptedRemote } from "../../tests/support/failingStores";
import {
  dismissButton,
  ENDED_AT,
  entryLinks,
  GAME_KEY,
  queryResumeNotice,
  resumeNotice,
  resumeUrl,
  ROUND_ONE_COMPLETE,
  ROUND_ONE_ONLY_SOFIA,
  THREE_PLAYER_ROSTER,
  totalLink,
} from "../../tests/support/resumeScreen";
import { confirmPoints, sessionWith } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const MULTI_ROUND_SCORES = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
  { player: "Sofia", round: 2, points: 4 },
];
const roundHeading = (round: number) => screen.getByRole("heading", { level: 2, name: `Round ${round}` });
const storedScores = (local: { read(key: string): unknown }) => (local.read(GAME_KEY) as { scores: unknown[]; round: number }).scores;

describe("Resume: the restored Scoreboard (AC1)", () => {
  it("AC1 resumed Scoreboard shows every player, round score and cumulative total exactly as stored", async () => {
    await openWithAutoSave(resumeUrl, { seed: [{ ...sessionWith(MULTI_ROUND_SCORES), round: 2 }] });

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    expect(totalLink("Sofia", 7)).toBeTruthy();
    expect(totalLink("Jane Doe", 5)).toBeTruthy();
    expect(roundHeading(2)).toBeTruthy();
    expect(screen.getAllByText("3").length).toBeGreaterThan(0);
    expect(screen.getAllByText("4").length).toBeGreaterThan(0);
  });

  it("AC1 when both local and backend copies exist the local copy is shown and the backend is not read", async () => {
    const backendCopy = sessionWith([{ player: "Sofia", round: 1, points: 99 }]);
    const backend = createScriptedRemote({ [GAME_KEY]: backendCopy });

    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_COMPLETE)], backend });

    expect(totalLink("Sofia", 3)).toBeTruthy();
    expect(totalLink("Sofia", 99)).toBeNull();
    expect(backend.gets).toEqual([]);
  });

  it("AC1 a missing local copy is restored from the backend and still shows the resume notice", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: sessionWith(ROUND_ONE_ONLY_SOFIA) });

    await openWithAutoSave(resumeUrl, { backend });

    await waitFor(() => expect(totalLink("Sofia", 3)).toBeTruthy());
    await waitFor(() => expect(queryResumeNotice()).toBeTruthy());
    expect(resumeNotice().textContent).toMatch(/Round 1: Jane Doe still to score/);
  });

  it("AC1 resume notice and backup restore notice both show, each found by its accessible name", async () => {
    const backend = createScriptedRemote({ [GAME_KEY]: sessionWith(ROUND_ONE_ONLY_SOFIA) });

    await openWithAutoSave(resumeUrl, { backend });

    await waitFor(() => expect(screen.getByText(/Restored from the backup copy/)).toBeTruthy());
    await waitFor(() => expect(queryResumeNotice()).toBeTruthy());
    expect(screen.getByText(/Restored from the backup copy/)).not.toBe(resumeNotice());
  });

  it("D3 opening the resume route writes nothing to storage and sends no sync", async () => {
    const backend = createScriptedRemote();

    const { local } = await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)], backend });
    const before = new Map(local.backing);

    await Promise.resolve();
    expect(backend.puts).toEqual([]);
    expect(local.backing).toEqual(before);
    expect(local.read(GAME_KEY)).toEqual(sessionWith(ROUND_ONE_ONLY_SOFIA));
  });
});

describe("Resume: the notice", () => {
  it("complete-round notice reads 'Session restored. Round N is complete.' and the Next Round prompt still shows", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_COMPLETE)] });

    expect(resumeNotice().textContent).toContain("Session restored. Round 1 is complete.");
    expect(screen.getByRole("button", { name: "Start Round 2" })).toBeTruthy();
  });

  it("AC3 mid-round notice names the players still to score in roster order", async () => {
    const session = { ...sessionWith([{ player: "Jane Doe", round: 1, points: 5 }]), roster: THREE_PLAYER_ROSTER };

    await openWithAutoSave(resumeUrl, { seed: [session] });

    const text = resumeNotice().textContent ?? "";
    expect(text).toMatch(/^Session restored\. Round 1: /);
    expect(text).toMatch(/still to score\.$/);
    expect(text).not.toContain("Jane Doe");
    expect(text.indexOf("Sofia")).toBeGreaterThan(-1);
    expect(text.indexOf("Marco")).toBeGreaterThan(text.indexOf("Sofia"));
  });

  it("a game with no scores reads 'Session restored. Round 1 has not started.'", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith()] });

    expect(resumeNotice().textContent).toContain("Session restored. Round 1 has not started.");
  });

  it("is a polite live region with a Dismiss button at least 44px tall, shown after the page heading and above the Round card", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)] });

    const notice = resumeNotice();
    expect(notice.getAttribute("aria-live") ?? "polite").toBe("polite");
    expect(dismissButton().className).toMatch(/min-h-11|h-11/);
    expect(notice.compareDocumentPosition(roundHeading(1)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("opening the resume route moves no focus; Dismiss moves focus to the Round card heading", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)] });
    expect(resumeNotice().contains(document.activeElement)).toBe(false);
    expect(document.activeElement).toBe(document.body);

    fireEvent.click(dismissButton());

    expect(queryResumeNotice()).toBeNull();
    expect(document.activeElement).toBe(roundHeading(1));
  });

  it("D4 an ended game opens with no resume notice and no score entry links", async () => {
    await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_COMPLETE, ENDED_AT)] });

    expect(screen.getByText("This game has ended.")).toBeTruthy();
    expect(queryResumeNotice()).toBeNull();
    expect(entryLinks()).toEqual([]);
  });
});

describe("Resume: continuing play", () => {
  it("AC2 after resuming a fully scored game, Next Round then a score for the new round is stored under that round and the total updates", async () => {
    const { local } = await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_COMPLETE)] });

    fireEvent.click(screen.getByRole("button", { name: "Next Round" }));
    fireEvent.click(screen.getByRole("link", { name: /^Enter score for Sofia/ }));
    confirmPoints(7);

    expect(storedScores(local)).toContainEqual({ player: "Sofia", round: 2, points: 7 });
    expect(storedScores(local)).toHaveLength(3);
    expect(totalLink("Sofia", 10)).toBeTruthy();
  });

  it("AC3 a score for a remaining player is stored under the same round and the round number does not change", async () => {
    const { local } = await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)] });

    fireEvent.click(screen.getByRole("link", { name: /^Enter score for Jane Doe/ }));
    confirmPoints(9);

    expect(storedScores(local)).toContainEqual({ player: "Jane Doe", round: 1, points: 9 });
    expect(storedScores(local)).toContainEqual({ player: "Sofia", round: 1, points: 3 });
    expect((local.read(GAME_KEY) as { round: number }).round).toBe(1);
    expect(roundHeading(1)).toBeTruthy();
  });

  it("AC4 a score added after resuming is written to localStorage and synced to the backend remote", async () => {
    const backend = createScriptedRemote();
    const { local } = await openWithAutoSave(resumeUrl, { seed: [sessionWith(ROUND_ONE_ONLY_SOFIA)], backend });

    fireEvent.click(screen.getByRole("link", { name: /^Enter score for Jane Doe/ }));
    confirmPoints(9);

    expect(storedScores(local)).toContainEqual({ player: "Jane Doe", round: 1, points: 9 });
    await waitFor(() => expect(backend.puts.length).toBeGreaterThan(0));
    const synced = backend.puts[backend.puts.length - 1];
    expect(synced.key).toBe(GAME_KEY);
    expect((synced.value as { scores: unknown[] }).scores).toContainEqual({ player: "Jane Doe", round: 1, points: 9 });
  });
});
