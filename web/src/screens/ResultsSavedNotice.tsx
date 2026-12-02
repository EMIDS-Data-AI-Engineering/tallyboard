import { resultsSavedMessage } from "./GameNotices";

export default function ResultsSavedNotice({ gameName }: { gameName: string }) {
  return (
    <div role="status" className="rounded-md border border-border bg-surface p-4 text-text">
      <p className="font-bold">Results saved</p>
      <p>{resultsSavedMessage(gameName)}</p>
    </div>
  );
}
