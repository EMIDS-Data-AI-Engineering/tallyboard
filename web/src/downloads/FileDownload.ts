/** Port: saves a text file on the user's device. Throws when the file cannot be saved. */
export interface FileDownload {
  save(fileName: string, text: string): void;
}
