export function makeWordTiles(text) {
  // Stable ordering keeps repeated letters as separate, selectable tiles.
  return [...text].map((letter,id) => ({ letter,id }))
    .sort((a,b) => ((a.id*17+11)%23)-((b.id*17+11)%23));
}
export function placeWordTile(text, chosen, tile) {
  if (chosen.includes(tile.id) || tile.id < 0 || tile.id >= [...text].length || [...text][tile.id] !== tile.letter) return chosen;
  return [...text][chosen.length] === tile.letter ? [...chosen,tile.id] : chosen;
}
export function dropWordTile(text,chosen,tile,slot) {
  const next=placeWordTile(text,chosen,tile);
  if(next===chosen)return {chosen,reason:'order'};
  if(slot!==chosen.length)return {chosen,reason:'slot'};
  return {chosen:next,reason:'placed'};
}
export function findDropSlot(rectangles,x,y) {
  return rectangles.findIndex(rect=>rect&&x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom);
}
