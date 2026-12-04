import { resultsSavedMessage } from "./GameNotices";
import { Announce } from "../layout/Announcer";

export default function ResultsSavedNotice({ gameName }: { gameName: string }) {
  const details = resultsSavedMessage(gameName);
  return (
    <div className="rounded-md border border-border bg-surface p-4 text-text">
      <Announce message={`Results saved. ${details}`} />
      <p className="font-bold">Results saved</p>
      <p>{details}</p>
    </div>
  );
}
