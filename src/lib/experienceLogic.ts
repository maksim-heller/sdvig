/**
 * Pure domain helpers for timing, oscilloscope waveform math,
 * pentatonic harmonic mapping, and global keyboard shortcut guards.
 */

export const BOOT_DURATION_MS = 1450;

export const PENTATONIC_RATIOS: readonly number[] = [
  1,          // D4
  1.189207,   // F4 (minor 3rd)
  1.33484,    // G4 (perfect 4th)
  1.498307,   // A4 (perfect 5th)
  1.781797,   // C5 (minor 7th)
];

const BASE_FREQUENCY_HZ = 293.66; // D4

export function computePentatonicFrequency(index: number): number {
  const safeIndex = Number.isFinite(index) ? Math.floor(index) : 0;
  const len = PENTATONIC_RATIOS.length;
  const wrapped = ((safeIndex % len) + len) % len;
  const octaveOffset = Math.floor(safeIndex / len);
  const clampedOctave = Math.max(-2, Math.min(2, octaveOffset));
  return Number((BASE_FREQUENCY_HZ * PENTATONIC_RATIOS[wrapped] * Math.pow(2, clampedOctave)).toFixed(2));
}

export function formatMoscowTime(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Europe/Moscow',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    // Fallback using UTC+3 offset when Intl timezone data is unavailable.
    const msk = new Date(date.getTime() + 3 * 60 * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(msk.getUTCHours())}:${pad(msk.getUTCMinutes())}:${pad(msk.getUTCSeconds())}`;
  }
}

export function computeBootProgress(elapsedMs: number, durationMs: number = BOOT_DURATION_MS): number {
  if (durationMs <= 0) return 100;
  const raw = Math.max(0, Math.min(1, elapsedMs / durationMs));
  // Smooth cubic ease-out so calibration accelerates early and snaps sharply into 100.
  const eased = 1 - Math.pow(1 - raw, 2.4);
  return Math.min(100, Math.round(eased * 100));
}

export interface Point2D {
  x: number;
  y: number;
}

export function computeOscilloscopePoints(
  progressPercent: number,
  phase: number,
  width: number,
  height: number,
  sampleCount: number = 96
): Point2D[] {
  const clampedProgress = Math.max(0, Math.min(100, progressPercent)) / 100;
  const count = Math.max(2, sampleCount);
  const centerY = height / 2;
  const activeWidth = width * Math.max(0.08, clampedProgress);
  const energy = Math.sin(clampedProgress * Math.PI); // Peaks mid-calibration, settles flat at 100.
  const maxAmp = (height * 0.34) * (0.18 + energy * 0.82);

  const points: Point2D[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = t * activeWidth;
    // Envelope pins both ends sharply to the centerline.
    const envelope = Math.sin(t * Math.PI);
    const carrier =
      Math.sin(t * 22 - phase * 1.4) * 0.58 +
      Math.sin(t * 47 + phase * 2.1) * 0.27 +
      Math.cos(t * 9 - phase * 0.7) * 0.15;
    const settleFactor = clampedProgress >= 0.99 ? 0.16 : 1;
    const y = centerY + carrier * envelope * maxAmp * settleFactor;
    points.push({ x, y });
  }
  return points;
}

export function buildSvgPolylinePath(points: Point2D[]): string {
  if (points.length === 0) return '';
  return points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
}

export function shouldIgnoreGlobalSpace(options: {
  tagName?: string;
  isContentEditable?: boolean;
  isBootOpen?: boolean;
  isLeadOpen?: boolean;
}): boolean {
  if (options.isBootOpen || options.isLeadOpen) return true;
  if (options.isContentEditable) return true;
  const tag = (options.tagName ?? '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A';
}
