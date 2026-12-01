// @vitest-environment happy-dom
import { cleanup, render, renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const contextModule = "./PlayerRegistryContext";

afterEach(cleanup);

describe("usePlayerRegistry", () => {
  it("returns the registry injected through the provider", async () => {
    const { PlayerRegistryProvider, usePlayerRegistry } = await import(/* @vite-ignore */ contextModule);
    const registry = { listPlayers: () => [], registerPlayer: () => ({ player: { name: "x" }, created: true }) };
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(PlayerRegistryProvider, { registry }, children);

    const { result } = renderHook(() => usePlayerRegistry(), { wrapper });

    expect(result.current).toBe(registry);
  });

  it("throws when no provider is mounted so a missing integration fails loudly", async () => {
    const { usePlayerRegistry } = await import(/* @vite-ignore */ contextModule);
    vi.spyOn(console, "error").mockImplementation(() => {});
    function Probe() {
      usePlayerRegistry();
      return null;
    }

    expect(() => render(createElement(Probe))).toThrow();
  });
});
