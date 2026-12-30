// The air a plunge drags down with it, on its way back up.
uniform float uTime;
uniform float uPixelsPerUnit;
uniform float uBurst;      // 1 at the moment of crossing, decaying
uniform vec3 uOrigin;
attribute vec4 aSeed;
varying float vAlpha;

void main() {
  float speed = 0.09 + aSeed.x * 0.16;
  float rise = fract(aSeed.y + uTime * speed);
  float depth = mix(8.5, 0.05, rise);
  float spread = 0.5 + 3.2 * aSeed.z;
  float angle = aSeed.w * 6.2832;
  vec3 p = uOrigin + vec3(cos(angle), 0.0, sin(angle)) * spread;
  p.x += sin(uTime * 2.3 + aSeed.x * 40.0) * 0.12;
  p.z += cos(uTime * 1.9 + aSeed.z * 40.0) * 0.12;
  p.y = -depth;

  vec4 view = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * view;
  float size = mix(0.02, 0.11, aSeed.x * aSeed.x * aSeed.x) * uPixelsPerUnit / max(-view.z, 0.2);
  gl_PointSize = clamp(size, 1.5, 46.0);
  float present = 0.2 + 0.8 * uBurst;
  vAlpha = step(aSeed.z * 0.7 + aSeed.x * 0.3, present) * smoothstep(0.25, 0.9, -view.z)
         * (1.0 - smoothstep(9.0, 22.0, -view.z)) * smoothstep(0.0, 0.1, rise);
}
