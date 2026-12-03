import { resultsSavedMessage } from "./GameNotices";
import LiveRegion from "./LiveRegion";

export default function ResultsSavedNotice({ gameName }: { gameName: string }) {
  const details = resultsSavedMessage(gameName);
  return (
    <div className="rounded-md border border-border bg-surface p-4 text-text">
      <LiveRegion message={`Results saved. ${details}`} />
      <p className="font-bold">Results saved</p>
      <p>{details}</p>
    </div>
  );
}
