import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePentatonicFrequency,
  computeBootProgress,
  computeOscilloscopePoints,
  buildSvgPolylinePath,
  formatMoscowTime,
  shouldIgnoreGlobalSpace,
} from './experienceLogic';

test('computePentatonicFrequency returns valid ascending minor pentatonic scale across octaves', () => {
  const f0 = computePentatonicFrequency(0);
  const f1 = computePentatonicFrequency(1);
  const f5 = computePentatonicFrequency(5);
  assert.ok(f0 > 290 && f0 < 296, `Expected D4 ~293.66, got ${f0}`);
  assert.ok(f1 > f0);
  assert.ok(Math.abs(f5 / f0 - 2) < 0.01, `Expected octave doubling, got ${f5 / f0}`);
  assert.ok(computePentatonicFrequency(-1) < f0);
});

test('computeBootProgress clamps and eases cleanly from 0 to 100', () => {
  assert.equal(computeBootProgress(-200), 0);
  assert.equal(computeBootProgress(0), 0);
  const mid = computeBootProgress(725, 1450);
  assert.ok(mid > 50 && mid < 95, `Expected eased mid progress, got ${mid}`);
  assert.equal(computeBootProgress(1450, 1450), 100);
  assert.equal(computeBootProgress(9999, 1450), 100);
});

test('computeOscilloscopePoints anchors ends to vertical center and builds valid SVG path', () => {
  const pts = computeOscilloscopePoints(50, 1.2, 800, 120, 40);
  assert.equal(pts.length, 40);
  assert.ok(Math.abs(pts[0].y - 60) < 0.01);
  assert.ok(Math.abs(pts[pts.length - 1].y - 60) < 0.01);
  const path = buildSvgPolylinePath(pts);
  assert.ok(path.startsWith('M '));
  assert.ok(path.includes(' L '));
});

test('formatMoscowTime outputs HH:MM:SS format', () => {
  const formatted = formatMoscowTime(new Date('2026-06-15T12:05:09.000Z'));
  assert.match(formatted, /^\d{2}:\d{2}:\d{2}$/);
  assert.equal(formatted, '15:05:09');
});

test('shouldIgnoreGlobalSpace blocks inputs, interactive controls, and open overlays', () => {
  assert.equal(shouldIgnoreGlobalSpace({ tagName: 'BODY' }), false);
  assert.equal(shouldIgnoreGlobalSpace({ tagName: 'DIV' }), false);
  assert.equal(shouldIgnoreGlobalSpace({ tagName: 'INPUT' }), true);
  assert.equal(shouldIgnoreGlobalSpace({ tagName: 'TEXTAREA' }), true);
  assert.equal(shouldIgnoreGlobalSpace({ tagName: 'BUTTON' }), true);
  assert.equal(shouldIgnoreGlobalSpace({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(shouldIgnoreGlobalSpace({ tagName: 'BODY', isBootOpen: true }), true);
  assert.equal(shouldIgnoreGlobalSpace({ tagName: 'BODY', isLeadOpen: true }), true);
});
