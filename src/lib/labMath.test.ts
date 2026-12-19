import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSplitPercent,
  computeFieldNoteIndex,
  computeKineticGlyphTransform,
  computeLayerTranslateZ,
  shouldDismissCard,
} from './labMath';

test('computeLayerTranslateZ expands symmetrically and boosts active layer', () => {
  const collapsedBottom = computeLayerTranslateZ(0, 5, 0, false, 240);
  const collapsedTop = computeLayerTranslateZ(4, 5, 0, false, 240);
  assert.ok(collapsedTop > collapsedBottom);
  assert.ok(collapsedTop - collapsedBottom === 20);

  assert.equal(computeLayerTranslateZ(0, 5, 1, false, 240), -120);
  assert.equal(computeLayerTranslateZ(2, 5, 1, false, 240), 0);
  assert.equal(computeLayerTranslateZ(4, 5, 1, false, 240), 120);
  assert.equal(computeLayerTranslateZ(2, 5, 1, true, 240), 24);
});

test('computeFieldNoteIndex maps pointer bounds onto pentatonic indices 0..9', () => {
  assert.equal(computeFieldNoteIndex(0, 1), 0);
  assert.equal(computeFieldNoteIndex(1, 0), 9);
  assert.equal(computeFieldNoteIndex(-2, 5), 0);
  assert.equal(computeFieldNoteIndex(3, -1), 9);
});

test('computeKineticGlyphTransform responds to amplitude and mode', () => {
  const zeroWave = computeKineticGlyphTransform(0, 1.2, 0, 'wave');
  assert.equal(zeroWave.y, 0);
  const highWave = computeKineticGlyphTransform(0, Math.PI / 2, 20, 'wave');
  assert.equal(highWave.y, 20);
  const spring = computeKineticGlyphTransform(1, 2.0, 18, 'spring');
  assert.ok(Number.isFinite(spring.y) && Number.isFinite(spring.scale));
  const glitch = computeKineticGlyphTransform(2, 3.3, 20, 'glitch');
  assert.ok(Number.isFinite(glitch.x) && Number.isFinite(glitch.rotate));
});

test('shouldDismissCard handles distance and flick velocity thresholds', () => {
  assert.equal(shouldDismissCard(20, 100), null);
  assert.equal(shouldDismissCard(130, 0), 'right');
  assert.equal(shouldDismissCard(-120, 0), 'left');
  assert.equal(shouldDismissCard(10, 600), 'right');
  assert.equal(shouldDismissCard(-10, -520), 'left');
});

test('clampSplitPercent keeps prism curtain safely inside frame', () => {
  assert.equal(clampSplitPercent(-10), 6);
  assert.equal(clampSplitPercent(150), 94);
  assert.equal(clampSplitPercent(42.34), 42.3);
  assert.equal(clampSplitPercent(Number.NaN), 50);
});
