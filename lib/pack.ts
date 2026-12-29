/** Space between the cards, in pixels */
export const GAP = 12;

/** Where a card goes: its first column, how many columns it takes, and its top and height in pixels */
export type Place = { column: number; columns: number; top: number; height: number };

const end = (place?: Place) => (place ? place.top + place.height + GAP : 0);

/** Puts each card as high as it fits. A card that ends too early is stretched down to the one below it, so no gap is left. */
export function pack(cards: { columns: number; height: number }[], columnCount: number): { columnCount: number; places: Place[] } {
  // The lowest card in each column so far
  const lowest: (Place | undefined)[] = Array(columnCount).fill(undefined);
  // A card can be stretched only while no other card is below it
  const stretches = (place?: Place) => place && lowest.filter((p) => p === place).length === place.columns;

  const places = cards.map((card) => {
    const columns = Math.min(card.columns, columnCount);
    const spots = Array.from({ length: columnCount - columns + 1 }, (_, column) => {
      const above = lowest.slice(column, column + columns);
      const top = Math.max(...above.map(end));
      const gap = above.reduce((sum, p) => sum + (stretches(p) ? 0 : top - end(p)), 0);
      return { gap, place: { column, columns, top, height: card.height } };
    });
    const { place } = spots.reduce((best, spot) => (spot.gap - best.gap || spot.place.top - best.place.top) < 0 ? spot : best);

    for (const p of lowest.slice(place.column, place.column + columns)) {
      if (p && stretches(p)) p.height = place.top - GAP - p.top;
    }
    lowest.fill(place, place.column, place.column + columns);
    return place;
  });

  // A wide card can leave a column empty although there are enough cards. Fewer, wider columns then fill the row
  const taken = places.reduce((sum, place) => sum + place.columns, 0);
  if (lowest.includes(undefined) && taken >= columnCount) return pack(cards, columnCount - 1);
  return { columnCount, places };
}
