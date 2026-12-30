// The stage (HA mark or shards) as a light source. Shared by the ocean and
// the haze around it.
uniform sampler2D uStageMap;    // premultiplied front view, with mipmaps
uniform vec3 uStagePosition;    // centre of the plane it stands on
uniform vec2 uStageHalf;        // half width and height (0 = absent)
uniform float uHazePower;
uniform float uReflectionPower;

const float STAGE_MAP_HEIGHT = 512.0;

vec4 sampleStage(vec2 offset, float lod) {
  vec2 uv = offset / (2.0 * uStageHalf) + 0.5;
  if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return vec4(0.0);
  return textureLod(uStageMap, uv, lod);
}

// Blue light scattered by the haze, at an offset (m) from the stage centre.
vec3 stageHaze(vec2 offset) {
  float r = length(offset * vec2(0.8, 1.0));
  return uHazePower * (vec3(0.006, 0.026, 0.045) * exp(-r / 5.5)
                     + vec3(0.0009, 0.0052, 0.0105) * exp(-r / 15.0));
}

// What a ray leaving the water finds on the stage's plane. `cone` is its
// angular spread: rough water and distance blur the result.
vec4 traceStage(vec3 origin, vec3 direction, float cone, out vec3 haze) {
  haze = vec3(0.0);
  float gap = uStagePosition.z - origin.z;
  if (uStageHalf.y <= 0.0 || gap >= 0.0 || direction.z > -0.01) return vec4(0.0);

  float travel = gap / direction.z;
  vec2 offset = origin.xy + direction.xy * travel - uStagePosition.xy;
  haze = stageHaze(offset);
  float texels = cone * travel / (2.0 * uStageHalf.y) * STAGE_MAP_HEIGHT;
  return sampleStage(offset, clamp(log2(max(texels, 1.0)), 0.0, 6.0)) * uReflectionPower;
}
