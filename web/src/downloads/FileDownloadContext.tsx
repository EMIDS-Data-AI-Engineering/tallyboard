import { createContext, useContext, type ReactNode } from "react";
import { browserFileDownload } from "./browserFileDownload";
import type { FileDownload } from "./FileDownload";

const FileDownloadContext = createContext<FileDownload>(browserFileDownload);

export function FileDownloadProvider({ fileDownload, children }: { fileDownload: FileDownload; children: ReactNode }) {
  return <FileDownloadContext.Provider value={fileDownload}>{children}</FileDownloadContext.Provider>;
}

export const useFileDownload = (): FileDownload => useContext(FileDownloadContext);
