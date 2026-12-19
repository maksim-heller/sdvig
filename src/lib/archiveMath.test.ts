import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEasingSvgPath,
  computeActiveCaseIndex,
  computeHorizontalTrackShift,
  computeTiltAngles,
  formatCaseCounter,
  getNextCaseIndex,
  parseCubicBezier,
} from './archiveMath';

test('parseCubicBezier extracts valid control points and falls back on bad input', () => {
  assert.deepEqual(parseCubicBezier('cubic-bezier(0.22, 1, 0.36, 1)'), {
    p1x: 0.22,
    p1y: 1,
    p2x: 0.36,
    p2y: 1,
  });
  assert.deepEqual(parseCubicBezier('ease-in-out'), {
    p1x: 0.16,
    p1y: 1,
    p2x: 0.3,
    p2y: 1,
  });
});

test('buildEasingSvgPath returns a cubic path anchored at bottom-left to top-right', () => {
  const path = buildEasingSvgPath('cubic-bezier(0.16, 1, 0.3, 1)', 120, 56, 8);
  assert.equal(path, 'M 8 48 C 24.6 8, 39.2 8, 112 8');
});

test('computeActiveCaseIndex and formatCaseCounter stay within bounds', () => {
  assert.equal(computeActiveCaseIndex(0, 4), 0);
  assert.equal(computeActiveCaseIndex(0.5, 4), 2);
  assert.equal(computeActiveCaseIndex(1, 4), 3);
  assert.equal(computeActiveCaseIndex(1.8, 4), 3);
  assert.equal(formatCaseCounter(0, 4), '01 / 04');
  assert.equal(formatCaseCounter(3, 4), '04 / 04');
  assert.equal(formatCaseCounter(9, 4), '04 / 04');
});

test('getNextCaseIndex wraps cleanly in both directions', () => {
  assert.equal(getNextCaseIndex(0, 4, -1), 3);
  assert.equal(getNextCaseIndex(3, 4, 1), 0);
  assert.equal(getNextCaseIndex(1, 4, 1), 2);
});

test('computeTiltAngles and computeHorizontalTrackShift clamp properly', () => {
  assert.deepEqual(computeTiltAngles(0.5, 0.5, 5), { rotateX: 0, rotateY: 0 });
  assert.deepEqual(computeTiltAngles(1, 0, 5), { rotateX: 5, rotateY: 5 });
  assert.deepEqual(computeTiltAngles(-2, 3, 5), { rotateX: -5, rotateY: -5 });
  assert.equal(computeHorizontalTrackShift(0, 1200), 0);
  assert.equal(computeHorizontalTrackShift(0.5, 1200), -600);
  assert.equal(computeHorizontalTrackShift(1.4, 1200), -1200);
});
