/** Pure layout arithmetic for asserting CSS grid behaviour that happy-dom cannot compute. */

const PIXELS_PER_REM = 16;
const GRID_GAP_PX = 16;
const CONTENT_WELL_MAX_PX = 75 * PIXELS_PER_REM;
const SMALL_BREAKPOINT_PX = 640;
const NARROW_PADDING_PX = 16;
const WIDE_PADDING_PX = 24;

/** How many tracks of at least minTrackPx fit side by side in contentWidthPx, as repeat(auto-fill, minmax(min, 1fr)) lays out. */
export function autoFillColumnCount(contentWidthPx: number, minTrackPx: number, gapPx: number = GRID_GAP_PX): number {
  return Math.max(1, Math.floor((contentWidthPx + gapPx) / (minTrackPx + gapPx)));
}

/** Width of one track once the free space is shared out equally. */
export function autoFillTrackWidth(contentWidthPx: number, minTrackPx: number, gapPx: number = GRID_GAP_PX): number {
  const columns = autoFillColumnCount(contentWidthPx, minTrackPx, gapPx);
  return (contentWidthPx - gapPx * (columns - 1)) / columns;
}

/** Width available inside the AppLayout content well: capped at max-w-content, less px-4 (below sm) or sm:px-6 padding. */
export function contentWidthAt(viewportWidthPx: number): number {
  const padding = viewportWidthPx >= SMALL_BREAKPOINT_PX ? WIDE_PADDING_PX : NARROW_PADDING_PX;
  return Math.min(viewportWidthPx, CONTENT_WELL_MAX_PX) - 2 * padding;
}

/** The minimum track size in px declared by a Tailwind class like grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))], or null. */
export function autoFillMinTrackPx(className: string): number | null {
  const match = className.match(/grid-cols-\[repeat\(auto-fill,minmax\(min\(100%,(\d+(?:\.\d+)?)rem\),1fr\)\)\]/);
  return match ? Number(match[1]) * PIXELS_PER_REM : null;
}
