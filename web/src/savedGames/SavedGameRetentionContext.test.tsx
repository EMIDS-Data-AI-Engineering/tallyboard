// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { gamesNumbered } from "../../tests/support/savedGameLimit";

const contextModule = "./SavedGameRetentionContext";
const retentionModule = "./SavedGameRetention";

afterEach(cleanup);

async function ProbeAndModules() {
  const { useSavedGameRetention, SavedGameRetentionProvider } = await import(/* @vite-ignore */ contextModule);
  const { inMemorySavedGameRetention } = await import(/* @vite-ignore */ retentionModule);
  const Probe = () => createElement("p", null, useSavedGameRetention().findGameToOverwrite()?.id ?? "nothing to overwrite");
  return { Probe, SavedGameRetentionProvider, inMemorySavedGameRetention };
}

describe("SavedGameRetentionContext", () => {
  it("fails loudly when no provider is mounted", async () => {
    const { Probe } = await ProbeAndModules();
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(() => render(createElement(Probe))).toThrow(/provider/i);
  });

  it("hands the provided retention to its consumers", async () => {
    const { Probe, SavedGameRetentionProvider, inMemorySavedGameRetention } = await ProbeAndModules();

    render(createElement(SavedGameRetentionProvider, { retention: inMemorySavedGameRetention(gamesNumbered(5)) }, createElement(Probe)));

    expect(screen.getByText("game-1")).toBeTruthy();
  });
});
