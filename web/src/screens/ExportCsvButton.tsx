import { useState } from "react";
import { Button } from "../components/Button";
import { useFileDownload } from "../downloads/FileDownloadContext";
import { csvFileName } from "../games/csvFileName";
import type { GameSession } from "../games/GameSession";
import { gameResultsCsv } from "../games/gameResultsCsv";
import { roundByRoundBreakdown } from "../games/roundByRoundBreakdown";
import {
  EXPORT_CSV_FAILED_MESSAGE,
  EXPORT_CSV_LABEL,
  FINAL_TOTAL_LABEL,
  HISTORY_ROUND_COLUMN_LABEL,
  TOTAL_SO_FAR_LABEL,
  historyRoundLabel,
} from "./GameNotices";
import { createdDateLabel } from "./savedTimeLabel";

const CSV_LABELS = {
  roundColumnLabel: HISTORY_ROUND_COLUMN_LABEL,
  roundLabel: historyRoundLabel,
  finalTotalLabel: FINAL_TOTAL_LABEL,
  totalSoFarLabel: TOTAL_SO_FAR_LABEL,
};

/** Downloads the game's results as a CSV file, entirely in the browser. */
export default function ExportCsvButton({ session }: { session: GameSession }) {
  const fileDownload = useFileDownload();
  const [failed, setFailed] = useState(false);

  const exportCsv = () => {
    try {
      fileDownload.save(csvFileName(session.name, createdDateLabel(session.createdAt)), gameResultsCsv(roundByRoundBreakdown(session), CSV_LABELS));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Button variant="secondary" className="min-h-11 w-full sm:w-auto" onClick={exportCsv}>{EXPORT_CSV_LABEL}</Button>
      {failed && <p role="alert" className="text-danger">{EXPORT_CSV_FAILED_MESSAGE}</p>}
    </div>
  );
}
