// One step of a damped 2D wave equation. State: R = height (m), G = velocity.
#define MAX_DROPS 4

uniform sampler2D uState;
uniform float uTexel;        // 1 / resolution
uniform float uCourant2;     // (wave speed * dt / cell size)^2
uniform vec2 uShift;         // how far the region moved since the last step (uv)
uniform vec3 uRegion;        // centre x, centre z, size (m)
uniform vec4 uStroke;        // pointer segment, from.xz -> to.xz
uniform float uStrokeStrength;
uniform vec4 uDrops[MAX_DROPS]; // x, z, radius, strength

varying vec2 vUv;

// Zero-volume profile: a dip with a raised rim, so only waves are left behind.
float dimple(float q) {
  return (1.0 - q) * exp(-q);
}

float segmentDistance(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
  return length(p - a - ab * t);
}

void main() {
  vec2 e = vec2(uTexel, 0.0);
  vec2 at = vUv + uShift;
  vec2 state = texture2D(uState, at).rg;

  // 9-point Laplacian keeps the rings circular.
  float cross = texture2D(uState, at + e.xy).r + texture2D(uState, at - e.xy).r
              + texture2D(uState, at + e.yx).r + texture2D(uState, at - e.yx).r;
  float diagonal = texture2D(uState, at + e.xx).r + texture2D(uState, at - e.xx).r
                 + texture2D(uState, at + vec2(e.x, -e.x)).r
                 + texture2D(uState, at + vec2(-e.x, e.x)).r;
  float laplacian = (4.0 * cross + diagonal - 20.0 * state.r) / 6.0;

  float velocity = (state.g + laplacian * uCourant2) * 0.991;
  float height = (state.r + velocity) * 0.9985;

  vec2 world = (vUv - 0.5) * uRegion.z + uRegion.xy;

  if (uStrokeStrength > 0.0) {
    float d = segmentDistance(world, uStroke.xy, uStroke.zw) / 0.34;
    height -= uStrokeStrength * dimple(d * d);
  }
  for (int i = 0; i < MAX_DROPS; i++) {
    vec4 drop = uDrops[i];
    if (drop.w > 0.0) {
      vec2 d = (world - drop.xy) / drop.z;
      height -= drop.w * dimple(dot(d, d));
    }
  }

  // Absorb waves at the border instead of reflecting them back.
  vec2 border = min(vUv, 1.0 - vUv);
  float sponge = mix(0.9, 1.0, smoothstep(0.0, 0.06, min(border.x, border.y)));

  gl_FragColor = vec4(height * sponge, velocity * sponge, 0.0, 1.0);
}
