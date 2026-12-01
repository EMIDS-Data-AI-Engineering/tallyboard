import { useId } from "react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { FOCUS_RING_CLASSES } from "./focusRing";
import { joinClasses } from "./joinClasses";
import { parseInteger } from "./parseInteger";

const INTEGER_PATTERN = "-?[0-9]*";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode"> {
  label: ReactNode;
  labelId?: string;
  onValueChange?: (value: string) => void;
  onIntegerChange?: (value: number | null) => void;
}

export function Input({ label, labelId, onValueChange, onIntegerChange, onChange, className, id, ...rest }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;
    onChange?.(event);
    onValueChange?.(raw);
    onIntegerChange?.(parseInteger(raw));
  }

  return (
    <div className="flex flex-col gap-1">
      <label id={labelId} htmlFor={inputId} className="font-medium text-text">
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        pattern={onIntegerChange ? INTEGER_PATTERN : undefined}
        className={joinClasses(
          "rounded-md border border-secondary bg-surface px-3 py-2 text-text",
          FOCUS_RING_CLASSES,
          className,
        )}
        onChange={handleChange}
        {...rest}
      />
    </div>
  );
}
