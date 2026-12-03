import type { Mesh } from "@babylonjs/core";

/**
 * Resize the HMD display box to a new width and height without moving or
 * resizing its children (lenses and eyes).
 *
 * The current size is measured from the box's own geometry and scaling, not
 * from its world-space bounding box. The world box only equals the display
 * size while the HMD is level and facing forward. Once Move HMD rotates the
 * display, the world box mixes in the depth and the other side, which made
 * every slider change rescale the display wrongly, growing it into a huge
 * sheet at steep angles.
 *
 * @param display The display box mesh, created with its width along local x
 *        and its height along local y.
 * @param width The target display width in metres.
 * @param height The target display height in metres.
 */
export function resizeDisplayMesh(display: Mesh, width: number, height: number) {
  // local (unscaled) half-extents of the box geometry
  const ext = display.getBoundingInfo().boundingBox.extendSize;
  const currWidth = 2 * ext.x * display.scaling.x;
  const currHeight = 2 * ext.y * display.scaling.y;

  // only update if the width or height has changed
  if (width === currWidth && height === currHeight) {
    return;
  }

  const scalingFactorX = width / currWidth;
  const scalingFactorY = height / currHeight;

  // detach children so they keep their world size and position
  const children = display.getChildMeshes();
  children.forEach((child) => {
    child.setParent(null);
  });

  // update the display size
  display.scaling.x *= scalingFactorX;
  display.scaling.y *= scalingFactorY;

  // reattach children
  children.forEach((child) => {
    child.setParent(display);
  });
}
