/**
 * VR-mode eye viewport layout.
 *
 * Each eye camera uses a frozen off-axis projection whose width:height ratio
 * comes from the simulated HMD (lens, display and eye geometry), not from the
 * browser canvas. If the two eye viewports simply took half the canvas each,
 * any canvas shape that differs from that ratio (for example a phone browser
 * with its address and tab bars showing) would stretch the rendered image.
 *
 * This shrinks each eye viewport to the projection's ratio, as large as fits
 * in its half of the canvas. It shrinks around the point where the eye's
 * optical axis meets the half-canvas layout, so in a Cardboard viewer the two
 * image centres stay under the lenses instead of drifting towards the middle.
 * Unused canvas becomes bars. All values are Babylon.js viewport fractions,
 * where (0, 0) is bottom-left.
 */
export interface VrEyeViewports {
  /** Width of each eye viewport, as a fraction of the canvas width. */
  width: number;
  /** Height of each eye viewport, as a fraction of the canvas height. */
  height: number;
  /** x of the left eye viewport. */
  leftX: number;
  /** x of the right eye viewport. */
  rightX: number;
  /** y of both eye viewports. */
  y: number;
}

/** Eye-space frustum bounds at the near plane, as used by the projection. */
export interface EyeFrustumBounds {
  leftForLeftEye: number;
  rightForLeftEye: number;
  leftForRightEye: number;
  rightForRightEye: number;
  top: number;
  bottom: number;
}

const HALF_AND_HALF: VrEyeViewports = { width: 0.5, height: 1, leftX: 0, rightX: 0.5, y: 0 };

/** Fraction across [lo, hi] where 0 sits, clamped to [0, 1]; 0.5 if degenerate. */
function axisFraction(lo: number, hi: number): number {
  const span = hi - lo;
  if (!(span > 0) || !Number.isFinite(lo) || !Number.isFinite(hi)) return 0.5;
  return Math.min(1, Math.max(0, -lo / span));
}

/**
 * @param canvasWidth Canvas render width in pixels.
 * @param canvasHeight Canvas render height in pixels.
 * @param b The eye frustum bounds (HMD instance fields).
 */
export function fitVrEyeViewports(
  canvasWidth: number,
  canvasHeight: number,
  b: EyeFrustumBounds,
): VrEyeViewports {
  const eyeWidth = b.rightForLeftEye - b.leftForLeftEye;
  const eyeHeight = b.top - b.bottom;
  const heightOverWidth = eyeHeight / eyeWidth;
  if (
    !(canvasWidth > 0) ||
    !(canvasHeight > 0) ||
    !(heightOverWidth > 0) ||
    !Number.isFinite(heightOverWidth)
  ) {
    return { ...HALF_AND_HALF };
  }

  // Largest eye size at the projection's ratio that fits in half the canvas.
  const eyeWidthPx = Math.min(canvasWidth / 2, canvasHeight / heightOverWidth);
  const width = eyeWidthPx / canvasWidth;
  const height = (eyeWidthPx * heightOverWidth) / canvasHeight;

  // Keep each optical axis where the half-and-half layout put it.
  const fxL = axisFraction(b.leftForLeftEye, b.rightForLeftEye);
  const fxR = axisFraction(b.leftForRightEye, b.rightForRightEye);
  const fy = axisFraction(b.bottom, b.top);
  return {
    width,
    height,
    leftX: fxL * (0.5 - width),
    rightX: 0.5 + fxR * (0.5 - width),
    y: fy * (1 - height),
  };
}
