import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampVelocitySkew,
  computeFractureSliceOffset,
  computeMarqueeSpeedMultiplier,
  computeWaveDisplacement,
  resolveActiveSectionCode,
} from './fieldMath';

test('computeWaveDisplacement pulls nearby points toward pointer and zeros far points', () => {
  const near = computeWaveDisplacement(100, 100, 160, 100, 200, 24);
  assert.ok(near.dx > 0, `Expected positive dx toward pointer, got ${near.dx}`);
  assert.equal(near.dy, 0);
  assert.ok(near.intensity > 0.5 && near.intensity < 1);

  const far = computeWaveDisplacement(0, 0, 500, 500, 200, 24);
  assert.equal(far.dx, 0);
  assert.equal(far.dy, 0);
  assert.equal(far.intensity, 0);
});

test('computeFractureSliceOffset amplifies offset when shockEnergy rises', () => {
  const calm = computeFractureSliceOffset(1, 0.2, 0, 0);
  const shocked = computeFractureSliceOffset(1, 0.2, 1, 0);
  assert.ok(Math.abs(shocked.offsetX) >= Math.abs(calm.offsetX));
});

test('clampVelocitySkew and computeMarqueeSpeedMultiplier clamp extremes safely', () => {
  assert.equal(clampVelocitySkew(99999, 14), 14);
  assert.equal(clampVelocitySkew(-99999, 14), -14);
  assert.equal(clampVelocitySkew(0, 14), 0);
  assert.equal(computeMarqueeSpeedMultiplier(0), 1);
  assert.equal(computeMarqueeSpeedMultiplier(99999), 5.2);
});

test('resolveActiveSectionCode matches section crossing the reading line', () => {
  const tops = [
    { id: 'hero', top: -800 },
    { id: 'manifesto', top: -120 },
    { id: 'archive', top: 520 },
    { id: 'blueprint', top: 1400 },
  ];
  assert.equal(resolveActiveSectionCode(tops, 220), '02 // МАНИФЕСТ');
  assert.equal(resolveActiveSectionCode(tops, 600), '03 // АРХИВ');
});
