// Light shafts: walks into the water along each pixel's view, and at every
// step asks how brightly the waves above are focusing light onto that point.
varying vec2 vUv;
varying vec3 vDirection;

const int MAX_STEPS = 9;
const float REACH = 62.0;

void main() {
  vec3 direction = normalize(vDirection);
  if (lensDepth(direction) <= 0.0) discard;

  // A different start for each pixel turns banding into fine grain.
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float total = 0.0;
  // While crossing, the lens needs the time, and hides the difference.
  int steps = uDepth < CROSSING ? 5 : MAX_STEPS;
  for (int i = 0; i < steps; i++) {
    float t = (float(i) + jitter) / float(steps);
    float d = 2.0 + REACH * t * t;
    vec3 p = cameraPosition + direction * d;
    if (p.y > 0.0) break;
    vec2 q = p.xz - p.y * vec2(0.18, -0.22);
    float broad = textureLod(uCaustics, q * 0.0125 + uTime * 0.0012, 3.0).r;
    float fine = textureLod(uCaustics, q.yx * 0.031 - uTime * 0.002, 3.0).r;
    float beam = smoothstep(0.14, 0.4, broad) * (0.2 + 2.4 * fine);
    // Short steps near the eye would otherwise count for too much.
    // Starting under the surface, so the horizon leaves no edge.
    total += beam * smoothstep(0.0, 9.0, -p.y) * exp(p.y / 21.0 - d * 0.016) * (0.22 + t);
  }
  vec3 color = uWaterTint * vec3(0.03, 0.052, 0.062) * total / float(steps) * 9.0 * uSurfaceLight;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = max(dither(gl_FragColor.rgb), 0.0);
}
