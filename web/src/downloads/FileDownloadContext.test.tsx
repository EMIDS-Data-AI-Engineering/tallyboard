// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

// Loaded at call time so a missing module fails the calling test only.
const contextModule = "./FileDownloadContext";
const adapterModule = "./browserFileDownload";


async function renderUsage(wrap?: (children: unknown) => unknown) {
  const { useFileDownload } = await import(/* @vite-ignore */ contextModule);
  let seen: unknown;
  const Probe = () => {
    seen = useFileDownload();
    return createElement("span", null, "probe");
  };
  const probe = createElement(Probe);
  render((wrap ? wrap(probe) : probe) as never);
  expect(screen.getByText("probe")).toBeTruthy();
  return seen;
}

describe("FileDownloadContext", () => {
  it("AC1 defaults to the browser adapter so the app needs no wiring", async () => {
    const { browserFileDownload } = await import(/* @vite-ignore */ adapterModule);

    expect(await renderUsage()).toBe(browserFileDownload);
  });

  it("AC3 hands descendants the download supplied to FileDownloadProvider", async () => {
    const { FileDownloadProvider } = await import(/* @vite-ignore */ contextModule);
    const fake = { save: vi.fn() };

    const seen = await renderUsage((children) => createElement(FileDownloadProvider, { fileDownload: fake }, children as never));

    expect(seen).toBe(fake);
  });
});
