// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { useEffect, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { ResumePoint } from "../games/resumePoint";
import ResumeNotice from "./ResumeNotice";

afterEach(cleanup);

const partialPoint: ResumePoint = { kind: "partial", round: 1, unscoredPlayers: ["Jane Doe"] };
const MESSAGE = "Session restored. Round 1: Jane Doe still to score.";

/** Mounts the notice only after a delay, as the backend load path does. */
function LateMount() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <ResumeNotice point={partialPoint} onDismiss={() => {}} /> : null;
}

describe("ResumeNotice live region", () => {
  it("is rendered empty first, before any effect has run", () => {
    const firstRender = renderToString(<ResumeNotice point={partialPoint} onDismiss={() => {}} />);
    expect(firstRender).toContain("></p>");
    expect(firstRender).not.toContain(MESSAGE);
  });

  it("holds the message once mounted", () => {
    render(<ResumeNotice point={partialPoint} onDismiss={() => {}} />);
    expect(screen.getByRole("status").textContent).toBe(MESSAGE);
  });

  it("announces a notice that mounts later, after the screen has already rendered", async () => {
    render(<LateMount />);
    expect((await screen.findByRole("status")).textContent).toBe(MESSAGE);
  });
});
