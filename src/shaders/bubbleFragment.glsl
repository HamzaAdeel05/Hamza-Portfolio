varying float vAlpha;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  // A bright rim, a glint from above and a clear middle.
  float rim = smoothstep(0.55, 0.92, r) * (1.0 - smoothstep(0.92, 1.0, r));
  float glint = 1.0 - smoothstep(0.0, 0.3, length(p - vec2(-0.28, -0.42)));
  gl_FragColor = vec4(vec3(0.45, 0.78, 1.0), (rim * (0.35 + 0.45 * step(p.y, 0.0)) + glint * 0.8) * vAlpha);
}
