import type { ButtonHTMLAttributes, Ref } from "react";
import { FOCUS_RING_CLASSES } from "./focusRing";
import { joinClasses } from "./joinClasses";

export type ButtonVariant = "primary" | "secondary" | "danger";

const BASE_CLASSES =
  `rounded-md border-2 border-transparent px-4 py-2 font-medium ${FOCUS_RING_CLASSES} ` +
  "disabled:border-dashed disabled:border-disabled-text disabled:bg-disabled disabled:text-disabled-text disabled:cursor-not-allowed";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-contrast",
  secondary: "bg-secondary text-secondary-contrast",
  danger: "bg-danger text-danger-contrast",
};

export const buttonClasses = (variant: ButtonVariant): string => joinClasses(BASE_CLASSES, VARIANT_CLASSES[variant]);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({ variant = "primary", type = "button", className, ...rest }: ButtonProps) {
  return <button type={type} className={joinClasses(buttonClasses(variant), className)} {...rest} />;
}
