/**
 * VR-mode eye viewport layout.
 *
 * The original VR layout gives each eye exactly half the canvas. That is the
 * reference: it is what a phone shows as a home-screen web app, where the
 * canvas is the whole screen.
 *
 * In a mobile browser the address and tab bars take part of the screen, so the
 * canvas is shorter than the screen and the same half-and-half split squashes
 * each eye view vertically. In that case this keeps the two eyes at the shape
 * they would have full screen: one panel with the screen's aspect ratio, as
 * tall as the canvas, centred, with the eyes meeting at the midline and bars
 * only at the outer edges.
 *
 * Every other case (home-screen app, desktop window, unknown screen size)
 * returns the original half-and-half layout unchanged.
 *
 * All values are Babylon.js viewport fractions, where (0, 0) is bottom-left.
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

export const HALF_AND_HALF: Readonly<VrEyeViewports> = { width: 0.5, height: 1, leftX: 0, rightX: 0.5, y: 0 };

/** Ignore aspect differences below this (rounding, thin safe-area insets). */
const TOLERANCE = 1.02;

/**
 * @param canvasWidth Canvas width (any unit, same as canvasHeight).
 * @param canvasHeight Canvas height.
 * @param screenWidth Device screen width in the same unit as canvas, or 0 to
 *        always use the original layout (for example on desktop).
 * @param screenHeight Device screen height, or 0.
 */
export function fitVrEyeViewports(
  canvasWidth: number,
  canvasHeight: number,
  screenWidth: number,
  screenHeight: number,
): VrEyeViewports {
  const values = [canvasWidth, canvasHeight, screenWidth, screenHeight];
  if (!values.every((v) => Number.isFinite(v) && v > 0)) {
    return { ...HALF_AND_HALF };
  }

  // Full-screen landscape panel ratio, whichever way the device reports it.
  const panelAspect = Math.max(screenWidth, screenHeight) / Math.min(screenWidth, screenHeight);
  const canvasAspect = canvasWidth / canvasHeight;

  // Only a canvas that is wider-and-shorter than the full screen (browser bars
  // eating height in landscape) gets corrected.
  if (canvasAspect <= panelAspect * TOLERANCE) {
    return { ...HALF_AND_HALF };
  }

  const width = (canvasHeight * panelAspect) / 2 / canvasWidth;
  return {
    width,
    height: 1,
    leftX: 0.5 - width,
    rightX: 0.5,
    y: 0,
  };
}
