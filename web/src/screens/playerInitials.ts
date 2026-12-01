const MAXIMUM_INITIALS = 2;

export function playerInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => word !== "")
    .slice(0, MAXIMUM_INITIALS)
    .map((word) => Array.from(word)[0].toUpperCase())
    .join("");
}
