import { Link, type LinkProps } from "react-router-dom";
import { buttonClasses, type ButtonVariant } from "./Button";
import { joinClasses } from "./joinClasses";

const LINK_AS_BUTTON_CLASSES = "inline-flex min-h-11 items-center justify-center";

export interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
}

/** A link that looks like a Button, for navigation that is not an action. */
export function ButtonLink({ variant = "primary", className, ...rest }: ButtonLinkProps) {
  return <Link className={joinClasses(buttonClasses(variant), LINK_AS_BUTTON_CLASSES, className)} {...rest} />;
}
