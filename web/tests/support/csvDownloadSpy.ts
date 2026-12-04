import { vi } from "vitest";

const BYTE_ORDER_MARK = "﻿";
const OBJECT_URL = "blob:csv-export-test";

export interface SavedFile {
  fileName: string;
  mimeType: string;
  /** The exact decoded text, byte order mark included. */
  text: string;
}

/** Watches the browser download path (object URL plus anchor click) so a screen can be exported without a real download. */
export function spyOnBrowserDownloads() {
  const blobs: Blob[] = [];
  const fileNames: string[] = [];
  const original = { create: URL.createObjectURL, revoke: URL.revokeObjectURL };
  const createObjectURL = vi.fn((blob: Blob) => {
    blobs.push(blob);
    return OBJECT_URL;
  });
  URL.createObjectURL = createObjectURL as unknown as typeof URL.createObjectURL;
  URL.revokeObjectURL = vi.fn() as unknown as typeof URL.revokeObjectURL;
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    fileNames.push(this.getAttribute("download") ?? "");
  });
  return {
    createObjectURL,
    fileNames,
    blobs,
    async saved(index = 0): Promise<SavedFile> {
      const blob = blobs[index];
      const bytes = new Uint8Array(await blob.arrayBuffer());
      return { fileName: fileNames[index], mimeType: blob.type, text: new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes) };
    },
    failNextDownload() {
      createObjectURL.mockImplementationOnce(() => {
        throw new Error("downloads are blocked");
      });
    },
    restore() {
      URL.createObjectURL = original.create;
      URL.revokeObjectURL = original.revoke;
      vi.restoreAllMocks();
    },
  };
}

/** The CSV text without its byte order mark, split into rows of cells (for files without quoted cells). */
export function csvRows(text: string): string[][] {
  return text
    .replace(BYTE_ORDER_MARK, "")
    .split("\r\n")
    .filter((line) => line !== "")
    .map((line) => line.split(","));
}
