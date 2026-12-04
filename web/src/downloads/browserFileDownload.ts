import type { FileDownload } from "./FileDownload";

const CSV_MIME_TYPE = "text/csv;charset=utf-8";

function createObjectUrl(blob: Blob): string {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
    throw new Error("This browser cannot create downloadable files.");
  }
  return URL.createObjectURL(blob);
}

function clickTemporaryAnchor(url: string, fileName: string): void {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
  }
}

/** Browser adapter: downloads through an object URL and a temporary anchor, never a print dialog. */
export const browserFileDownload: FileDownload = {
  save(fileName, text) {
    const url = createObjectUrl(new Blob([text], { type: CSV_MIME_TYPE }));
    try {
      clickTemporaryAnchor(url, fileName);
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 0);
    }
  },
};
