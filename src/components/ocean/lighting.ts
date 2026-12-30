import { Color, Vector2, Vector3, type Texture } from "three";
import { createNoiseTexture } from "./noiseTexture";
import { WAVE_PHASES } from "./waves";

const color = (r: number, g: number, b: number) => new Color().setRGB(r, g, b);

/** Residual sky light at night, and the pale horizon that closes the journey. */
const NIGHT = { light: color(0.0008, 0.0014, 0.0022), haze: color(0.0006, 0.0022, 0.0048) };
const DAWN = { light: color(0.2, 0.29, 0.38), haze: color(0.005, 0.015, 0.032) };

/**
 * The scene's lighting rig. Every surface uses a custom shader, so lights are
 * shared uniforms rather than three.js light objects. The objects below are
 * passed to materials by reference: change one here and the sky, water, mist
 * and particles all follow.
 */
export const lightingUniforms = {
  uLightDirection: { value: new Vector3(0, 0.13, -1).normalize() },
  uLightColor: { value: NIGHT.light.clone() },
  uHazeColor: { value: NIGHT.haze.clone() },
  uNoise: { value: createNoiseTexture() },
  uZenithColor: { value: color(0.0001, 0.0003, 0.0007) },
};

export function setDawn(amount: number) {
  lightingUniforms.uLightColor.value.lerpColors(NIGHT.light, DAWN.light, amount);
  lightingUniforms.uHazeColor.value.lerpColors(NIGHT.haze, DAWN.haze, amount);
}

/**
 * The luminous stage (HA mark or shards) as a light source: a live front view
 * standing on a plane, which the water reflects and the haze glows with.
 */
export const stageUniforms = {
  uStageMap: { value: null as Texture | null },
  uStagePosition: { value: new Vector3() },
  /** Zero means there is no stage. */
  uStageHalf: { value: new Vector2() },
  uHazePower: { value: 0 },
  uReflectionPower: { value: 0 },
};

/** The water itself, for everything that can be inside it. See medium.glsl. */
export const mediumUniforms = {
  uDepth: { value: -1.5 },
  uClarity: { value: 1 },
  uSurfaceLight: { value: 1 },
  uWaterTint: { value: new Vector3(0.35, 0.8, 1.15) },
  uCaustics: { value: null as Texture | null },
  uWavePhase: { value: WAVE_PHASES },
};

/** From deeper than this neither the surface nor anything above it shows (m). */
export const SURFACE_VISIBLE_FROM = 30.5;

/** Within this distance of the surface the camera is partly in it (m). */
export const CROSSING = 1.2;

/** Water left on the lens after it passes the surface, 1 to 0. */
export const lensUniforms = { uWet: { value: 0 } };
/** The burst of bubbles from a plunge, 1 to 0. */
export const plunge = { value: 0 };

export function setWater(
  depth: number,
  water: { clarity: number; tint: [number, number, number]; dawn: number },
  delta: number,
) {
  const before = mediumUniforms.uDepth.value;
  const { uWet } = lensUniforms;
  uWet.value *= Math.exp(-delta * 2.4);
  plunge.value *= Math.exp(-delta * 0.55);
  if (before * depth < 0 && Math.abs(before - depth) < 3) {
    // Runs off quickly in air; below, it is washed away at once.
    uWet.value = depth > 0 ? 0.45 : 1;
    plunge.value = 1;
  }
  mediumUniforms.uDepth.value = depth;
  mediumUniforms.uClarity.value = water.clarity;
  mediumUniforms.uSurfaceLight.value = 1 + water.dawn * 0.7;
  mediumUniforms.uWaterTint.value.set(...water.tint);
}

/** Opening sequence, 0 to 1 each: atmosphere, then mark, then reflection. */
export const entrance = { haze: 0, mark: 0, reflection: 0 };

/** Seconds of simulated time, advanced once per frame by SceneDirector. */
export const timeUniform = { value: 0 };
