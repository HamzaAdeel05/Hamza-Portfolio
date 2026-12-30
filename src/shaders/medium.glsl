// The water as something to be inside of. Needs waves.glsl before it.
uniform float uDepth;        // metres of water above the camera; negative = air
uniform float uClarity;
uniform float uSurfaceLight;
uniform vec3 uWaterTint;
uniform sampler2D uCaustics; // tiling light pattern, with mipmaps

// The lens sits behind a glass dome this large (m), so that the waterline
// takes time to climb across it instead of flicking past.
const float DOME = 1.0;
// Further than this from the surface, the dome cannot touch it. See CROSSING
// in lighting.ts.
const float CROSSING = 1.2;

float surfaceHeight(vec2 p) {
  float height = 0.0;
  for (int i = 0; i < GEOMETRY_WAVES; i++) {
    vec4 wave = uWaves[i];
    vec2 shape = waveShape(wavePhase(p, wave, i));
    height += (shape.x - WAVE_MEAN) * wave.w;
    p -= wave.xy * shape.y * wave.w * WAVE_DRAG;
  }
  return height;
}

// Metres of water above this pixel's point on the dome.
float lensDepth(vec3 direction) {
  if (abs(uDepth) > CROSSING) return uDepth;
  vec3 p = cameraPosition + normalize(direction) * DOME;
  return surfaceHeight(p.xz) - p.y;
}

// Water takes red first, then green, then blue.
vec3 extinction(float d) {
  return exp(-d / uClarity * vec3(0.040, 0.021, 0.016));
}

// What one sees where there is nothing but water.
vec3 waterBody(vec3 direction) {
  float up = 0.5 + 0.5 * direction.y;
  float daylight = exp(-max(uDepth, 0.0) / 24.0) * uSurfaceLight;
  return uWaterTint * (vec3(0.0030, 0.0062, 0.0084) * (0.3 + 0.7 * up)
                     + vec3(0.020, 0.058, 0.088) * daylight * up * up * up);
}

vec3 throughWater(vec3 color, vec3 direction, float d) {
  vec3 kept = extinction(d);
  return color * kept + waterBody(direction) * (1.0 - kept);
}

// Light focused by the waves onto whatever lies below them.
float caustic(vec3 p, float lod) {
  vec2 q = p.xz - p.y * vec2(0.18, -0.22);
  float a = textureLod(uCaustics, q * 0.061 + uTime * 0.006, lod).r;
  float b = textureLod(uCaustics, q.yx * 0.043 - uTime * 0.005, lod).r;
  return min(a, b);
}
