import type { ReactNode } from "react";

export type StackGap = "cards" | "sections" | "fields";

const GAP_CLASSES: Record<StackGap, string> = {
  cards: "gap-6",
  sections: "gap-10",
  fields: "gap-5",
};

export interface StackProps {
  gap: StackGap;
  children: ReactNode;
}

export function Stack({ gap, children }: StackProps) {
  return <div className={`flex flex-col ${GAP_CLASSES[gap]}`}>{children}</div>;
}

export default Stack;
