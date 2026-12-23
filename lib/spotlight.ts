export interface SpotlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SpotlightPoint {
  x: number;
  y: number;
  inside: boolean;
}

export function computeSpotlightPoint(
  clientX: number,
  clientY: number,
  rect: SpotlightRect,
): SpotlightPoint {
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: 0, y: 0, inside: false };
  }

  const x = Math.round(clientX - rect.left) || 0;
  const y = Math.round(clientY - rect.top) || 0;
  const inside =
    clientX >= rect.left &&
    clientX <= rect.left + rect.width &&
    clientY >= rect.top &&
    clientY <= rect.top + rect.height;

  return { x, y, inside };
}
