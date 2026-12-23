export interface TiltRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface TiltTarget {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  shiftX: number;
  shiftY: number;
}

export const REST_TILT: TiltTarget = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  shiftX: 0,
  shiftY: 0,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeTiltTarget(
  clientX: number,
  clientY: number,
  rect: TiltRect,
  maxTiltDeg = 9,
): TiltTarget {
  if (rect.width <= 0 || rect.height <= 0) {
    return REST_TILT;
  }

  const px = clamp((clientX - rect.left) / rect.width, 0, 1);
  const py = clamp((clientY - rect.top) / rect.height, 0, 1);
  const nx = px * 2 - 1;
  const ny = py * 2 - 1;

  return {
    rotateX: -ny * maxTiltDeg || 0,
    rotateY: nx * maxTiltDeg || 0,
    glareX: px * 100,
    glareY: py * 100,
    shiftX: -nx || 0,
    shiftY: -ny || 0,
  };
}

export function lerpTilt(current: TiltTarget, target: TiltTarget, alpha: number): TiltTarget {
  const factor = clamp(alpha, 0, 1);
  return {
    rotateX: current.rotateX + (target.rotateX - current.rotateX) * factor,
    rotateY: current.rotateY + (target.rotateY - current.rotateY) * factor,
    glareX: current.glareX + (target.glareX - current.glareX) * factor,
    glareY: current.glareY + (target.glareY - current.glareY) * factor,
    shiftX: current.shiftX + (target.shiftX - current.shiftX) * factor,
    shiftY: current.shiftY + (target.shiftY - current.shiftY) * factor,
  };
}

export function isTiltSettled(current: TiltTarget, target: TiltTarget, epsilon = 0.03): boolean {
  return (
    Math.abs(current.rotateX - target.rotateX) <= epsilon &&
    Math.abs(current.rotateY - target.rotateY) <= epsilon &&
    Math.abs(current.glareX - target.glareX) <= epsilon * 5 &&
    Math.abs(current.glareY - target.glareY) <= epsilon * 5 &&
    Math.abs(current.shiftX - target.shiftX) <= epsilon &&
    Math.abs(current.shiftY - target.shiftY) <= epsilon
  );
}
