export type KineticPreset = 'wave' | 'spring' | 'glitch';

/** Computes centered Z offset (px) for each layer in the 3D exploded blueprint stack. */
export function computeLayerTranslateZ(
  index: number,
  total: number,
  explodeProgress: number,
  isActive: boolean,
  maxSpread = 240
): number {
  if (total <= 1) return isActive ? 24 : 0;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(explodeProgress) ? explodeProgress : 0));
  const normalized = index / (total - 1) - 0.5; // -0.5 .. +0.5
  const collapsedGap = index * 5 - ((total - 1) * 5) / 2;
  const explodedZ = normalized * maxSpread;
  const baseZ = collapsedGap + (explodedZ - collapsedGap) * clamped;
  return Number((baseZ + (isActive ? 24 : 0)).toFixed(2));
}

/** Maps normalized pointer position inside LAB_01 field onto pentatonic chord indices 0..9. */
export function computeFieldNoteIndex(normX: number, normY: number): number {
  const cx = Math.min(1, Math.max(0, Number.isFinite(normX) ? normX : 0.5));
  const cy = Math.min(1, Math.max(0, Number.isFinite(normY) ? normY : 0.5));
  const xStep = Math.round(cx * 5);
  const yBoost = Math.round((1 - cy) * 4);
  return Math.min(9, Math.max(0, xStep + yBoost));
}

/** Computes per-glyph compositor transform for LAB_02 kinetic headline generator. */
export function computeKineticGlyphTransform(
  index: number,
  phase: number,
  amplitude: number,
  mode: KineticPreset
): { x: number; y: number; rotate: number; scale: number } {
  const safeAmp = Math.max(0, amplitude);

  if (mode === 'spring') {
    const raw = Math.sin(phase * 1.15 - index * 0.55);
    const bounce = Math.sign(raw) * Math.pow(Math.abs(raw), 0.65);
    return {
      x: 0,
      y: Number((bounce * safeAmp * 1.05).toFixed(2)),
      rotate: Number((bounce * 7).toFixed(2)),
      scale: Number((1 + Math.abs(bounce) * 0.08).toFixed(3)),
    };
  }

  if (mode === 'glitch') {
    const tick = Math.floor(phase * 4.5 + index * 1.7);
    const pseudo = Math.sin(tick * 12.9898 + index * 78.233);
    const burst = Math.abs(pseudo) > 0.66 ? pseudo : pseudo * 0.16;
    return {
      x: Number((burst * safeAmp * 0.45).toFixed(2)),
      y: Number((Math.cos(tick * 7.1 + index) * safeAmp * 0.38).toFixed(2)),
      rotate: Number((burst * 11).toFixed(2)),
      scale: Number((1 + (Math.abs(pseudo) > 0.8 ? 0.09 : 0)).toFixed(3)),
    };
  }

  // Default smooth sine wave
  const s = Math.sin(phase - index * 0.62);
  const c = Math.cos(phase - index * 0.62);
  return {
    x: 0,
    y: Number((s * safeAmp).toFixed(2)),
    rotate: Number((c * 5.5).toFixed(2)),
    scale: Number((1 + s * 0.045).toFixed(3)),
  };
}

/** Determines whether a dragged LAB_03 card should be dismissed left, right, or snap back. */
export function shouldDismissCard(
  offsetX: number,
  velocityX: number,
  offsetThreshold = 95,
  velocityThreshold = 460
): 'left' | 'right' | null {
  if (offsetX > offsetThreshold || velocityX > velocityThreshold) return 'right';
  if (offsetX < -offsetThreshold || velocityX < -velocityThreshold) return 'left';
  return null;
}

/** Clamps LAB_04 Before/After prism split slider cleanly inside [6..94]. */
export function clampSplitPercent(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Number(Math.min(94, Math.max(6, value)).toFixed(1));
}
