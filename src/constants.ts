/**
 * @file Constants used throughout the application
 * @author Chek
 */

import {Vector3} from "@babylonjs/core";

// Use layer masks to control what is rendered by the cameras
// - this is a bit mask, so we can combine the layers with bitwise OR
//   e.g., to render the Scene and UI, we set the layerMask to 0x1 | 0x2 = 0x3
//   - in case you forgot the bitwise OR: 0001 | 0010 = 0011
// - 0x1: render the Scene (primitives only)
// - 0x2: render the HMD
// - 0x4: render the Frustum
// - 0x8: render the UI
// - 0x10: render Gaussian Splat for main camera
// - 0x20: render Gaussian Splat for left eye camera
// - 0x40: render Gaussian Splat for right eye camera
export const LAYER_NONE = 0x0;
export const LAYER_SCENE = 0x1;
export const LAYER_HMD = 0x2;
export const LAYER_FRUSTUM = 0x4;
export const LAYER_UI = 0x8;
export const LAYER_SPLAT_MAIN = 0x10;
export const LAYER_SPLAT_LEFT = 0x20;
export const LAYER_SPLAT_RIGHT = 0x40;
export const LAYER_SCENE_HMD_FRUSTUM = LAYER_SCENE | LAYER_HMD | LAYER_FRUSTUM;
export const LAYER_SCENE_FRUSTUM = LAYER_SCENE | LAYER_FRUSTUM;

// Configuration for the main camera
export const MAIN_CAM_POS = new Vector3(0.7, 0.7, -1);
export const CAM_SPEED = 0.03;

// Configuration for visualizations
export const MESH_EDGE_WIDTH = 0.1;
export const VIEWPORT_BORDER_THICKNESS = 3;

// Configuration for the Vergence-Accommodation Conflict (VAC) visualizer
// - VAC_COMFORT_DIOPTRES: half-width of the "zone of comfort" in dioptres.
//   Conflicts within +/- this value are considered comfortable
//   (Shibata et al. 2011, "The zone of comfort").
// - default/min/max vergence distance (metres) for the fixation target the
//   eyes converge on; accommodation distance is fixed by the optics.
export const VAC_COMFORT_DIOPTRES = 0.5;
export const VERGENCE_DIST_DEFAULT = 1.0;
export const VERGENCE_DIST_MIN = 0.2;
export const VERGENCE_DIST_MAX = 3.0;

// Configuration for the PIP view
export const PIP_VIEWPORT_WIDTH = 0.25; // 25% of the screen width (deprecated, use BASE_PIP_WIDTH_FRACTION)
export const BASE_PIP_WIDTH_FRACTION = 0.20; // Base PIP viewport width as fraction of canvas (20%)
export const MAX_PIP_WIDTH_FRACTION = 0.45; // Maximum PIP viewport width (45% per viewport, 90% total for two)
export const MAX_PIP_HEIGHT_FRACTION = 0.9; // Maximum PIP viewport height (90% of canvas)

/**
 * Interface for HMD device presets
 * Allows easy addition of new HMD device configurations
 */
export interface HMDPreset {
  // Physical dimensions (meters)
  eyeRelief: number;
  displayWidth: number;
  displayHeight: number;
  displayDepth: number;
  lensDiameter: number;
  lensDepth: number;
  eyeDiameter: number;
  
  // Optical parameters
  ipd: number;
  f: number;  // focal length
  distLens2Display: number;
  
  // Other
  farFromNear: number;
  displayPPI: number;
}

/**
 * Google Cardboard V2 HMD preset
 * Specs: f=40mm, ipd=64mm, eyeRelief=18mm, distLens2Display=39mm,
 *        lensDiameter=34mm
 * Display: iPhone 17 Pro / 18 Pro screen (6.3-inch, 2622x1206 px at 460 ppi)
 *          = 144.8mm x 66.6mm, from Apple's published tech specs. Matching the
 *          real phone keeps simulated millimetres equal to real ones in a
 *          Cardboard. Earlier versions used 120.96mm x 68mm.
 */
export const HMD_CARDBOARD_V2: HMDPreset = {
  eyeRelief: 0.018,
  displayWidth: 0.1448,
  displayHeight: 0.0666,
  displayDepth: 0.005,
  lensDiameter: 0.034,
  lensDepth: 0.005,
  eyeDiameter: 0.015,
  ipd: 0.065,
  f: 0.043,
  distLens2Display: 0.042,
  farFromNear: 1.5,
  displayPPI: 400,
};

// Base HMD display dimensions for scaling calculations (from Cardboard 2.0 preset)
export const BASE_DISPLAY_WIDTH = HMD_CARDBOARD_V2.displayWidth;
export const BASE_DISPLAY_HEIGHT = HMD_CARDBOARD_V2.displayHeight;

// Display mode
export enum DisplayMode {
    Simulation = "simulation",
    VR = "vr",
}

// VAC visualizer modes, cycled by a single toggle:
// - Off: no VAC overlay or readout.
// - Scene: 3D overlay on; a ray is cast forward from the HMD and the nearest
//   object it hits sets the vergence distance, so the conflict reflects the real
//   object the user is looking at.
// - Manual: 3D overlay on; the vergence distance is set manually with a slider,
//   to probe the VAC for a hypothetical object at a chosen distance.
export enum VacMode {
    Off = "off",
    Scene = "scene",
    Manual = "manual",
}
