// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Loaded at call time so a missing module fails the calling test only.
const adapterModule = "./browserFileDownload";
const loadAdapter = async () => (await import(/* @vite-ignore */ adapterModule)).browserFileDownload;

const OBJECT_URL = "blob:test-object-url";
const originalCreate = URL.createObjectURL;
const originalRevoke = URL.revokeObjectURL;

interface ClickedAnchor {
  href: string;
  download: string;
  attachedToDocument: boolean;
}

let createObjectURL: ReturnType<typeof vi.fn>;
let revokeObjectURL: ReturnType<typeof vi.fn>;
let clicked: ClickedAnchor[];

beforeEach(() => {
  vi.useFakeTimers();
  clicked = [];
  createObjectURL = vi.fn(() => OBJECT_URL);
  revokeObjectURL = vi.fn();
  URL.createObjectURL = createObjectURL as unknown as typeof URL.createObjectURL;
  URL.revokeObjectURL = revokeObjectURL as unknown as typeof URL.revokeObjectURL;
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    clicked.push({ href: this.getAttribute("href") ?? "", download: this.getAttribute("download") ?? "", attachedToDocument: document.body.contains(this) });
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  URL.createObjectURL = originalCreate;
  URL.revokeObjectURL = originalRevoke;
});

describe("browserFileDownload", () => {
  it("AC1 creates a text/csv Blob URL and clicks an attached anchor whose download attribute is the file name", async () => {
    const browserFileDownload = await loadAdapter();

    browserFileDownload.save("friday-rummy-2026-01-05.csv", "Round,Sofia\r\n");

    const blob: Blob = createObjectURL.mock.calls[0][0];
    expect(blob.type).toMatch(/^text\/csv/);
    expect(clicked).toEqual([{ href: OBJECT_URL, download: "friday-rummy-2026-01-05.csv", attachedToDocument: true }]);
  });

  it("AC1 puts the exact text, byte order mark included, into the downloaded file", async () => {
    const browserFileDownload = await loadAdapter();

    browserFileDownload.save("a.csv", "﻿Round,Sofia\r\n");

    const blob: Blob = createObjectURL.mock.calls[0][0];
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes)).toBe("﻿Round,Sofia\r\n");
  });

  it("AC1 removes the anchor afterwards and revokes the URL on the next tick, not before", async () => {
    const browserFileDownload = await loadAdapter();

    browserFileDownload.save("a.csv", "x");

    expect(document.querySelectorAll("a[download]")).toHaveLength(0);
    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.runOnlyPendingTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith(OBJECT_URL);
  });

  it("AC1 never opens a print dialog or a new window", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const browserFileDownload = await loadAdapter();

    browserFileDownload.save("a.csv", "x");

    expect(print).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
  });

  it("AC1 throws when URL.createObjectURL is unavailable and clicks nothing", async () => {
    (URL as { createObjectURL?: unknown }).createObjectURL = undefined;
    const browserFileDownload = await loadAdapter();

    expect(() => browserFileDownload.save("a.csv", "x")).toThrow();
    expect(clicked).toEqual([]);
  });

  it("AC1 removes its anchor and still revokes the URL when the click throws", async () => {
    vi.mocked(HTMLAnchorElement.prototype.click).mockImplementation(() => {
      throw new Error("blocked");
    });
    const browserFileDownload = await loadAdapter();

    expect(() => browserFileDownload.save("a.csv", "x")).toThrow("blocked");

    expect(document.querySelectorAll("a[download]")).toHaveLength(0);
    vi.runOnlyPendingTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith(OBJECT_URL);
  });
});
