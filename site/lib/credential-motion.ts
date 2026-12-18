// Measure each direction against the edge the visitor can actually see.
// The folded pocket sits higher than its final position by foldedRise.
const foldedTrigger = .83;
const expandedTrigger = .86;
const reverseDistance = 18;

export function createFolderTrigger() {
  let open = false;
  let furthest = Infinity;

  // Only emit a crossing, so a manual click isn't undone on the next frame.
  return (bottom: number, height: number, foldedRise: number): boolean | undefined => {
    // The two trigger zones can overlap. Require a genuine reversal before
    // switching direction, even when scrolling stops in the overlap.
    if (open) {
      furthest = Math.min(furthest, bottom);
      if (bottom <= height * expandedTrigger || bottom - furthest < reverseDistance) return;
    } else {
      furthest = Math.max(furthest, bottom);
      const start = Math.min(height * foldedTrigger + foldedRise, height - 16);
      if (bottom > start || furthest - bottom < reverseDistance) return;
    }
    furthest = bottom;
    open = !open;
    return open;
  };
}
