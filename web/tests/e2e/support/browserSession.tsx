import { cleanup, render } from "@testing-library/react";
import { vi } from "vitest";
import type { FileDownload } from "../../../src/downloads/FileDownload";

const appModule = "../../../src/App";
const fileDownloadModule = "../../../src/downloads/FileDownloadContext";

interface OpenAppOptions {
  /** Replaces the browser's real download; the App is wrapped in the provider only when one is given. */
  fileDownload?: FileDownload;
}

export type BrowserView = ReturnType<typeof render>;

/** Opens the real App at a URL as a freshly loaded tab: every module is rebuilt over the same browser storage. */
export async function openApp(url: string, { fileDownload }: OpenAppOptions = {}): Promise<BrowserView> {
  window.history.pushState({}, "", url);
  vi.resetModules();
  const { default: App } = await import(/* @vite-ignore */ appModule);
  if (!fileDownload) return render(<App />);
  const { FileDownloadProvider } = await import(/* @vite-ignore */ fileDownloadModule);
  return render(
    <FileDownloadProvider fileDownload={fileDownload}>
      <App />
    </FileDownloadProvider>,
  );
}

/** Closes the tab and the browser: session storage goes, local storage stays for the next openApp. */
export function closeBrowser(view: BrowserView): void {
  view.unmount();
  window.sessionStorage.clear();
}

/** Starts a test from an empty browser. */
export function startWithEmptyBrowser(): void {
  cleanup();
  window.localStorage.clear();
  window.sessionStorage.clear();
}
