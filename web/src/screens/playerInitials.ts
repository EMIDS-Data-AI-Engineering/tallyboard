const MAXIMUM_INITIALS = 2;

/** Up to two capital letters taken from the first letters of the name's words. */
export function playerInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => word !== "")
    .slice(0, MAXIMUM_INITIALS)
    .map((word) => Array.from(word)[0].toUpperCase())
    .join("");
}
