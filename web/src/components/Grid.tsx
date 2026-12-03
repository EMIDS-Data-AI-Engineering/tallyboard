import type { ReactNode } from "react";

export type GridColumns = 1 | 2 | 3 | 4 | "fill";

const COLUMN_CLASSES: Record<GridColumns, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  fill: "grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))]",
};

export interface GridProps {
  columns?: GridColumns;
  children: ReactNode;
}

export function Grid({ columns = 1, children }: GridProps) {
  return <div className={`grid gap-4 ${columns === "fill" ? "" : "grid-cols-1 "}${COLUMN_CLASSES[columns]}`}>{children}</div>;
}
