import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitVrEyeViewports, HALF_AND_HALF } from '../src/vrViewport.ts';

const close = (actual, expected, msg) => assert.ok(
  Math.abs(actual - expected) < 1e-9,
  `${msg ?? ''} ${actual} should equal ${expected}`,
);

// iPhone-style screen, reported in portrait as iOS does.
const SCREEN_W = 390, SCREEN_H = 844;

test('home-screen app (canvas is the whole screen) keeps the original layout', () => {
  assert.deepEqual(fitVrEyeViewports(844, 390, SCREEN_W, SCREEN_H), HALF_AND_HALF);
});

test('screen reported in landscape order gives the same answer', () => {
  assert.deepEqual(fitVrEyeViewports(844, 390, SCREEN_H, SCREEN_W), HALF_AND_HALF);
  const a = fitVrEyeViewports(844, 281, SCREEN_W, SCREEN_H);
  const b = fitVrEyeViewports(844, 281, SCREEN_H, SCREEN_W);
  assert.deepEqual(a, b);
});

test('tiny safe-area or rounding differences keep the original layout', () => {
  assert.deepEqual(fitVrEyeViewports(844, 385, SCREEN_W, SCREEN_H), HALF_AND_HALF);
});

test('desktop or unknown screen (0) keeps the original layout', () => {
  assert.deepEqual(fitVrEyeViewports(1600, 900, 0, 0), HALF_AND_HALF);
  assert.deepEqual(fitVrEyeViewports(1600, 900, NaN, 900), HALF_AND_HALF);
  assert.deepEqual(fitVrEyeViewports(0, 900, SCREEN_W, SCREEN_H), HALF_AND_HALF);
});

test('taller-than-screen canvas (portrait, split view) keeps the original layout', () => {
  assert.deepEqual(fitVrEyeViewports(390, 700, SCREEN_W, SCREEN_H), HALF_AND_HALF);
  assert.deepEqual(fitVrEyeViewports(500, 390, SCREEN_W, SCREEN_H), HALF_AND_HALF);
});

for (const [name, w, h] of [
  ['Safari with address and tab bars', 844, 281],
  ['Safari with compact bar', 844, 340],
  ['very short canvas', 844, 150],
]) {
  test(`${name}: each eye keeps its full-screen shape, eyes touch at the midline`, () => {
    const v = fitVrEyeViewports(w, h, SCREEN_W, SCREEN_H);
    // eye shape in pixels equals the home-screen eye shape
    const eyeAspect = (v.width * w) / (v.height * h);
    close(eyeAspect, (SCREEN_H / 2) / SCREEN_W, 'eye w/h');
    close(v.height, 1, 'full height');
    close(v.y, 0);
    close(v.leftX + v.width, 0.5, 'left eye ends at midline');
    close(v.rightX, 0.5, 'right eye starts at midline');
    assert.ok(v.leftX > 0 && v.rightX + v.width < 1, 'bars only at the outer edges');
  });
}
