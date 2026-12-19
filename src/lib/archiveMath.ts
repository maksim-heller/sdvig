export interface BezierPoints {
  p1x: number;
  p1y: number;
  p2x: number;
  p2y: number;
}

const DEFAULT_BEZIER: BezierPoints = {
  p1x: 0.16,
  p1y: 1,
  p2x: 0.3,
  p2y: 1,
};

/** Parses a CSS cubic-bezier(...) string into normalized control points. */
export function parseCubicBezier(curve: string): BezierPoints {
  const match = curve.match(
    /cubic-bezier\(\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)\s*\)/i
  );
  if (!match) return DEFAULT_BEZIER;

  const [, raw1x, raw1y, raw2x, raw2y] = match;
  const p1x = Math.min(1, Math.max(0, Number(raw1x)));
  const p2x = Math.min(1, Math.max(0, Number(raw2x)));
  const p1y = Number(raw1y);
  const p2y = Number(raw2y);

  if ([p1x, p1y, p2x, p2y].some((n) => !Number.isFinite(n))) {
    return DEFAULT_BEZIER;
  }

  return { p1x, p1y, p2x, p2y };
}

/** Builds an SVG path d-attribute visualizing a cubic-bezier easing curve. */
export function buildEasingSvgPath(
  curve: string,
  width = 120,
  height = 56,
  padding = 8
): string {
  const { p1x, p1y, p2x, p2y } = parseCubicBezier(curve);
  const innerW = Math.max(1, width - padding * 2);
  const innerH = Math.max(1, height - padding * 2);

  const sx = padding;
  const sy = padding + innerH;
  const ex = padding + innerW;
  const ey = padding;

  const c1x = sx + p1x * innerW;
  const c1y = sy - p1y * innerH;
  const c2x = sx + p2x * innerW;
  const c2y = sy - p2y * innerH;

  const f = (n: number) => Number(n.toFixed(1));
  return `M ${f(sx)} ${f(sy)} C ${f(c1x)} ${f(c1y)}, ${f(c2x)} ${f(c2y)}, ${f(ex)} ${f(ey)}`;
}

/** Clamps normalized scroll progress [0..1] to the active case study index. */
export function computeActiveCaseIndex(progress: number, total: number): number {
  if (total <= 1) return 0;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  return Math.min(total - 1, Math.max(0, Math.round(clamped * (total - 1))));
}

/** Formats zero-padded editorial case counter like "01 / 04". */
export function formatCaseCounter(activeIndex: number, total: number): string {
  const safeTotal = Math.max(1, Math.floor(total));
  const safeIndex = Math.min(safeTotal - 1, Math.max(0, Math.floor(activeIndex)));
  const current = String(safeIndex + 1).padStart(2, '0');
  const max = String(safeTotal).padStart(2, '0');
  return `${current} / ${max}`;
}

/** Wraps next/previous navigation index cleanly around [0..total-1]. */
export function getNextCaseIndex(current: number, total: number, delta: 1 | -1): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}

/** Computes GPU-friendly 3D tilt angles from normalized cursor coordinates [0..1]. */
export function computeTiltAngles(
  relX: number,
  relY: number,
  maxDeg = 5
): { rotateX: number; rotateY: number } {
  const nx = Math.min(1, Math.max(0, relX)) - 0.5;
  const ny = Math.min(1, Math.max(0, relY)) - 0.5;
  return {
    rotateX: Number((-ny * 2 * maxDeg).toFixed(2)),
    rotateY: Number((nx * 2 * maxDeg).toFixed(2)),
  };
}

/** Maps normalized scroll progress [0..1] to horizontal track translateX in px. */
export function computeHorizontalTrackShift(progress: number, maxShiftPx: number): number {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const safeMax = Math.max(0, maxShiftPx);
  return Number((-clamped * safeMax).toFixed(1));
}
