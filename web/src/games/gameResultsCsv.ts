import { csvField } from "./csvField";
import type { RoundByRoundBreakdown } from "./roundByRoundBreakdown";

export interface GameResultsCsvLabels {
  roundColumnLabel: string;
  roundLabel: (round: number) => string;
  finalTotalLabel: string;
  totalSoFarLabel: string;
}

const BYTE_ORDER_MARK = "﻿";
const LINE_END = "\r\n";

const rowOf = (cells: (string | number | null)[]): string => cells.map((cell) => csvField(cell ?? "")).join(",");

/** The game's per-round scores and totals as CSV text, labelled by player name and round. */
export function gameResultsCsv(breakdown: RoundByRoundBreakdown, labels: GameResultsCsvLabels): string {
  const totalLabel = breakdown.completed ? labels.finalTotalLabel : labels.totalSoFarLabel;
  const rows = [
    rowOf([labels.roundColumnLabel, ...breakdown.players]),
    ...(breakdown.anyScoreEntered ? breakdown.rounds.map((each) => rowOf([labels.roundLabel(each.round), ...each.points])) : []),
    rowOf([totalLabel, ...breakdown.totals]),
  ];
  return BYTE_ORDER_MARK + rows.join(LINE_END) + LINE_END;
}
