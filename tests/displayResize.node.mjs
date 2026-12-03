import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { resizeDisplayMesh } from '../src/displayResize.ts';

const W = 0.1448, H = 0.0666, D = 0.005, IPD = 0.065;
const engine = new NullEngine();

// Same construction as HMD: display box with a lens child rotated 90 degrees.
function makeHmd() {
  const scene = new Scene(engine);
  const display = MeshBuilder.CreateBox('display', { width: W, height: H, depth: D }, scene);
  display.position.copyFrom(new Vector3(0, 0.1, -0.5));
  const lens = MeshBuilder.CreateCylinder('lensL', { diameter: 0.034, height: 0.005, tessellation: 24 }, scene);
  lens.rotation.x = Math.PI / 2;
  lens.parent = display;
  lens.position.x -= IPD / 2;
  lens.position.z -= 0.042;
  return { scene, display, lens };
}
const trueSize = (display) => {
  const ext = display.getBoundingInfo().boundingBox.extendSize;
  return [2 * ext.x * display.scaling.x, 2 * ext.y * display.scaling.y];
};
const worldScale = (mesh) => { mesh.computeWorldMatrix(true); const s = new Vector3(); mesh.getWorldMatrix().decompose(s); return s; };
const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} should equal ${b}`);

const deg = Math.PI / 180;
for (const [name, rx, ry] of [
  ['level', 0, 0], ['yaw 45', 0, 45 * deg], ['tilted up 60', -60 * deg, 0],
  ['tilted up 85', -85 * deg, 0], ['yaw 85', 0, 85 * deg], ['yaw and tilt', -40 * deg, 70 * deg],
]) {
  test(`${name}: repeated slider updates keep the display at its set size`, () => {
    const { scene, display, lens } = makeHmd();
    display.rotation.set(rx, ry, 0);
    display.computeWorldMatrix(true);
    const lensBefore = worldScale(lens);
    for (let i = 0; i < 20; i++) { resizeDisplayMesh(display, W, H); display.computeWorldMatrix(true); }
    const [w, h] = trueSize(display);
    close(w, W, 'width'); close(h, H, 'height');
    const lensAfter = worldScale(lens);
    close(lensAfter.x, lensBefore.x, 'lens x scale'); close(lensAfter.y, lensBefore.y, 'lens y scale'); close(lensAfter.z, lensBefore.z, 'lens z scale');
    scene.dispose();
  });

  test(`${name}: changing width and height resizes exactly`, () => {
    const { scene, display, lens } = makeHmd();
    display.rotation.set(rx, ry, 0);
    display.computeWorldMatrix(true);
    resizeDisplayMesh(display, 0.2, 0.09); display.computeWorldMatrix(true);
    resizeDisplayMesh(display, 0.12, 0.068); display.computeWorldMatrix(true);
    const [w, h] = trueSize(display);
    close(w, 0.12, 'width'); close(h, 0.068, 'height');
    const s = worldScale(lens);
    assert.ok(Math.abs(s.x - 1) < 1e-6 && Math.abs(s.y - 1) < 1e-6 && Math.abs(s.z - 1) < 1e-6, 'lens stays its real size');
    scene.dispose();
  });
}
