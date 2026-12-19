/**
 * Pure math helpers for the interactive Hero magnetic field canvas,
 * seismic fracture offsets, velocity marquee skew clamping, and scroll telemetry.
 */

export const SECTION_TELEMETRY = [
  { id: 'hero', code: '01 // ИМПУЛЬС' },
  { id: 'manifesto', code: '02 // МАНИФЕСТ' },
  { id: 'archive', code: '03 // АРХИВ' },
  { id: 'blueprint', code: '04 // СХЕМА' },
  { id: 'lab', code: '05 // ПОЛИГОН' },
  { id: 'pricing', code: '06 // ТАРИФЫ' },
] as const;

export interface WaveDisplacement {
  dx: number;
  dy: number;
  intensity: number; // 0..1 deformation ratio for accent highlighting
}

/**
 * Computes gravitational elastic grid displacement toward a pointer.
 */
export function computeWaveDisplacement(
  px: number,
  py: number,
  pointerX: number,
  pointerY: number,
  radius: number = 220,
  strength: number = 26
): WaveDisplacement {
  const rx = pointerX - px;
  const ry = pointerY - py;
  const distSq = rx * rx + ry * ry;
  const maxSq = radius * radius;
  if (distSq >= maxSq || distSq < 0.0001) {
    return { dx: 0, dy: 0, intensity: 0 };
  }
  const dist = Math.sqrt(distSq);
  const t = 1 - dist / radius;
  // Smooth bell curve keeps edges calm and core elastic.
  const pull = t * t * (3 - 2 * t);
  const inv = 1 / dist;
  return {
    dx: rx * inv * pull * strength,
    dy: ry * inv * pull * strength,
    intensity: pull,
  };
}

/**
 * Computes deterministic diagonal slice offset for fracture mode.
 */
export function computeFractureSliceOffset(
  rowIndex: number,
  time: number,
  shockEnergy: number,
  pointerRatioX: number = 0
): { offsetX: number; offsetY: number } {
  const band = Math.sin(rowIndex * 1.73 + time * 1.6);
  const spike = Math.abs(band) > 0.62 ? Math.sign(band) : 0;
  const baseShift = spike * (6 + shockEnergy * 28);
  const pointerBias = pointerRatioX * 14 * (rowIndex % 2 === 0 ? 1 : -1);
  return {
    offsetX: baseShift + pointerBias,
    offsetY: spike * shockEnergy * -6,
  };
}

/**
 * Bounds marquee skewX degrees so high-speed scroll feels visceral without breaking readability.
 */
export function clampVelocitySkew(velocityPxPerSec: number, maxSkewDeg: number = 14): number {
  if (!Number.isFinite(velocityPxPerSec)) return 0;
  const raw = (velocityPxPerSec / 1800) * maxSkewDeg;
  return Math.max(-maxSkewDeg, Math.min(maxSkewDeg, raw));
}

/**
 * Computes dynamic marquee speed multiplier from vertical scroll velocity.
 */
export function computeMarqueeSpeedMultiplier(velocityPxPerSec: number): number {
  if (!Number.isFinite(velocityPxPerSec)) return 1;
  const boost = Math.min(4.2, Math.abs(velocityPxPerSec) / 550);
  return 1 + boost;
}

/**
 * Resolves the active section code based on the section closest to the reading line.
 */
export function resolveActiveSectionCode(
  sectionTops: Array<{ id: string; top: number }>,
  readingLineY: number = 220
): string {
  let activeId = 'hero';
  for (const sec of sectionTops) {
    if (sec.top <= readingLineY) {
      activeId = sec.id;
    }
  }
  const found = SECTION_TELEMETRY.find((item) => item.id === activeId);
  return found ? found.code : SECTION_TELEMETRY[0].code;
}
