import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitVrEyeViewports } from '../src/vrViewport.ts';

const close = (actual, expected, msg) => assert.ok(
  Math.abs(actual - expected) < 1e-9,
  `${msg ?? ''} ${actual} should equal ${expected}`,
);

// Default Cardboard bounds from the simulator readouts (asymmetric, nasal 0.040).
const cardboard = {
  leftForLeftEye: -0.040, rightForLeftEye: 0.046,
  leftForRightEye: -0.046, rightForRightEye: 0.040,
  top: 0.048, bottom: -0.048,
};
const symmetric = {
  leftForLeftEye: -0.04, rightForLeftEye: 0.04,
  leftForRightEye: -0.04, rightForRightEye: 0.04,
  top: 0.03, bottom: -0.03,
};
const vertical = { ...cardboard, top: 0.06, bottom: -0.02 };

// Canvas fraction where an eye's optical axis lands for a viewport.
const axisX = (x, w, lo, hi) => x + w * (-lo / (hi - lo));
const axisY = (y, h, lo, hi) => y + h * (-lo / (hi - lo));

for (const [bname, b] of [['cardboard', cardboard], ['symmetric', symmetric], ['vertically asymmetric', vertical]]) {
  const eye = (b.top - b.bottom) / (b.rightForLeftEye - b.leftForLeftEye);
  // reference axes from the old half-and-half layout
  const refL = axisX(0, 0.5, b.leftForLeftEye, b.rightForLeftEye);
  const refR = axisX(0.5, 0.5, b.leftForRightEye, b.rightForRightEye);
  const refY = axisY(0, 1, b.bottom, b.top);

  for (const [name, w, h] of [
    ['home-screen app, landscape phone', 2532, 1170],
    ['Safari with address and tab bars', 2532, 900],
    ['very short canvas', 2000, 400],
    ['tall canvas', 1000, 1600],
  ]) {
    test(`${bname}, ${name}: correct aspect, inside its half, axes unmoved`, () => {
      const v = fitVrEyeViewports(w, h, b);
      close((v.height * h) / (v.width * w), eye, 'aspect');
      // one axis is filled, nothing overflows
      assert.ok(Math.abs(v.width - 0.5) < 1e-9 || Math.abs(v.height - 1) < 1e-9);
      assert.ok(v.leftX >= -1e-12 && v.leftX + v.width <= 0.5 + 1e-12, 'left eye in left half');
      assert.ok(v.rightX >= 0.5 - 1e-12 && v.rightX + v.width <= 1 + 1e-12, 'right eye in right half');
      assert.ok(v.y >= -1e-12 && v.y + v.height <= 1 + 1e-12, 'eyes inside canvas height');
      // optical axes stay where the half-and-half layout put them
      close(axisX(v.leftX, v.width, b.leftForLeftEye, b.rightForLeftEye), refL, 'left axis');
      close(axisX(v.rightX, v.width, b.leftForRightEye, b.rightForRightEye), refR, 'right axis');
      close(axisY(v.y, v.height, b.bottom, b.top), refY, 'vertical axis');
    });
  }
}

test('an exactly matching canvas gives the old half-and-half layout', () => {
  const eye = (cardboard.top - cardboard.bottom) / (cardboard.rightForLeftEye - cardboard.leftForLeftEye);
  const v = fitVrEyeViewports(2000, 1000 * eye, cardboard);
  close(v.width, 0.5); close(v.height, 1); close(v.leftX, 0); close(v.rightX, 0.5); close(v.y, 0);
});

test('falls back to half-and-half for unusable input', () => {
  const half = { width: 0.5, height: 1, leftX: 0, rightX: 0.5, y: 0 };
  assert.deepEqual(fitVrEyeViewports(0, 900, cardboard), half);
  assert.deepEqual(fitVrEyeViewports(2532, 0, cardboard), half);
  assert.deepEqual(fitVrEyeViewports(2532, 900, { ...cardboard, top: 0, bottom: 0 }), half);
  assert.deepEqual(fitVrEyeViewports(2532, 900, { ...cardboard, rightForLeftEye: NaN }), half);
});
