// Fractional positions: to put an item between two others, take the midpoint.
// Moving an item then updates ONE database row instead of renumbering the whole list.
const GAP = 1000

export const positionBetween = (before?: number, after?: number) => {
  if (before === undefined && after === undefined) return GAP
  if (before === undefined) return (after as number) - GAP
  if (after === undefined) return before + GAP
  return (before + after) / 2
}
