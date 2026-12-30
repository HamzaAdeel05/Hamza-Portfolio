import { Vector3, Vector4, type Ray } from "three";

/**
 * Single source of truth for the swell. The same wave table feeds the vertex
 * shader, the fragment shader, and the CPU lookup that puts the cursor on the
 * water, so all three always agree.
 */
export const WAVE_COUNT = 22;
/** Waves long enough to displace geometry; the rest only bend the normals. */
export const GEOMETRY_WAVES = 7;
/** How strongly each wave drags the domain, which breaks up straight crests. */
export const WAVE_DRAG = 0.9;

/**
 * 1 = open sea. A calm swell keeps reflections together, while livelier fine
 * waves break them into shards.
 */
const SWELL = 0.36;
const CHOP = 0.72;

/** What waves.glsl expects from every material that includes it. */
export const WAVE_DEFINES = {
  WAVE_COUNT,
  GEOMETRY_WAVES,
  WAVE_DRAG: WAVE_DRAG.toFixed(3),
};

const GRAVITY = 9.81;
/** Mean of exp(sin(x) - 1), removed so the sea level stays at y = 0. */
const WAVE_MEAN = 0.4658;
const LONGEST_WAVE = 34;
const WIND_ANGLE = 1.25;

/** xy = direction, z = wavenumber, w = amplitude (m) */
export const WAVES: Vector4[] = Array.from({ length: WAVE_COUNT }, (_, i) => {
  const t = i / (WAVE_COUNT - 1);
  const wavenumber = (Math.PI * 2) / (LONGEST_WAVE * Math.pow(0.72, i));
  const slope =
    (i < GEOMETRY_WAVES ? SWELL : CHOP) *
    (0.05 + 0.042 * Math.sin(Math.PI * Math.min(1, t * 1.4)));
  // Golden-ratio sequence: evenly spread, never repeating directions.
  const jitter = ((i * 0.618034 + 0.37) % 1) * 2 - 1;
  const angle = WIND_ANGLE + jitter * (0.55 + t * 1.5);
  return new Vector4(
    Math.cos(angle),
    Math.sin(angle),
    wavenumber,
    slope / wavenumber,
  );
});

/** Each wave's travel so far, worked out once per frame for every shader. */
export const WAVE_PHASES = new Float32Array(WAVE_COUNT);

export function setWaveTime(time: number) {
  for (let i = 0; i < WAVE_COUNT; i++) {
    WAVE_PHASES[i] = (time * Math.sqrt(GRAVITY * WAVES[i].z)) % (Math.PI * 2);
  }
}

export function waveHeight(x: number, z: number, time: number): number {
  let height = 0;
  for (let i = 0; i < GEOMETRY_WAVES; i++) {
    const { x: dx, y: dz, z: k, w: amplitude } = WAVES[i];
    const phase = (x * dx + z * dz) * k - time * Math.sqrt(GRAVITY * k);
    const wave = Math.exp(Math.sin(phase) - 1);
    const drag = wave * Math.cos(phase) * amplitude * WAVE_DRAG;
    height += (wave - WAVE_MEAN) * amplitude;
    x -= dx * drag;
    z -= dz * drag;
  }
  return height;
}

const MARCH_STEPS = 32;
const MARCH_BOUND = 1.4;

/** Finds where a ray meets the moving surface. Returns false if it misses. */
export function intersectWater(
  ray: Ray,
  time: number,
  maxDistance: number,
  target: Vector3,
): boolean {
  const { origin, direction } = ray;
  if (direction.y > -1e-4) return false;

  const start = Math.max(0, (MARCH_BOUND - origin.y) / direction.y);
  const end = Math.min(maxDistance, (-MARCH_BOUND - origin.y) / direction.y);
  if (start >= end) return false;

  let previousGap = Infinity;
  let previousT = start;
  for (let i = 0; i <= MARCH_STEPS; i++) {
    const t = start + ((end - start) * i) / MARCH_STEPS;
    ray.at(t, target);
    const gap = target.y - waveHeight(target.x, target.z, time);
    if (gap <= 0) {
      const blend =
        previousGap === Infinity ? 1 : previousGap / (previousGap - gap);
      ray.at(previousT + (t - previousT) * blend, target);
      return true;
    }
    previousGap = gap;
    previousT = t;
  }
  return false;
}
