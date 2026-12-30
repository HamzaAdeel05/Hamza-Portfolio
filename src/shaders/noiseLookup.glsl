// The same functions as noise.glsl, with the four corners of every cell read
// from a texture (see noiseTexture.ts) instead of being hashed for each pixel.
uniform sampler2D uNoise;

float hash21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  vec4 corners = texelFetch(uNoise, ivec2(i) & 255, 0);
  vec2 rows = mix(corners.xz, corners.yw, f.x);
  return mix(rows.x, rows.y, f.y);
}
