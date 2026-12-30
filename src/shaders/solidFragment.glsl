// Rock and ruins: almost black, drawn only by the light that finds them:
// from the surface, broken up by the waves, and from the shards.
varying vec3 vWorld;
varying vec3 vNormalWorld;
#ifdef RUIN
varying vec3 vLocal;  // -0.5 to 0.5
varying vec3 vSize;
varying float vSeed;
#endif

void main() {
  vec3 normal = normalize(vNormalWorld);
  vec3 toPixel = vWorld - cameraPosition;
  float d = length(toPixel);
  vec3 direction = toPixel / d;

  float grain = 0.55 + 0.9 * valueNoise(vWorld.xz * 1.7 + vWorld.y * 1.3) * valueNoise(vWorld.zy * 0.6 + vWorld.x * 0.4);
  float down = max(normal.y, 0.0) * 0.85 + 0.15;
  float focus = 0.25 + 3.4 * caustic(vWorld, clamp(log2(d * 0.12), 0.0, 5.0));
  vec3 light = uWaterTint * vec3(0.5, 0.75, 0.85) * uSurfaceLight * exp(vWorld.y / 17.0) * down * focus * 0.5;

  // The shards light their surroundings, and lie as a soft pool on the ground.
  if (uStagePosition.y < 0.0) {
    vec3 toStage = uStagePosition - vWorld;
    float r = length(toStage);
    float lambert = max(dot(normal, toStage / r), 0.0) * 0.8 + 0.2;
    light += uHazePower * uWaterTint * vec3(0.55, 1.0, 1.2) * lambert * 1.5 / (1.0 + r * r / 210.0);
    vec2 offset = vec2(vWorld.x - uStagePosition.x, -2.0);
    float along = (vWorld.z - uStagePosition.z) / 13.0;
    light += sampleStage(offset, 6.0).rgb * uReflectionPower * vec3(0.5, 0.9, 1.2)
           * exp(-along * along) * max(normal.y, 0.0) * 1.6;
  }
  vec3 color = vec3(0.035, 0.05, 0.058) * grain * light;

  #ifdef RUIN
  // Edges catch a little light, and a few carry a lit seam.
  vec3 edge = (0.5 - abs(vLocal)) * vSize;
  float nearest = min(max(edge.x, edge.y), min(max(edge.y, edge.z), max(edge.x, edge.z)));
  color += (1.0 - smoothstep(0.0, 0.10 + d * 0.003, nearest)) * uWaterTint * vec3(0.012, 0.024, 0.034);
  float seam = 1.0 - smoothstep(0.05, 0.09 + d * 0.002, abs(vLocal.x * vSize.x));
  color += seam * step(0.62, vSeed) * step(0.5, normal.z) * smoothstep(0.5, 0.2, abs(vLocal.y))
         * vec3(0.20, 0.38, 0.5) * (0.7 + 0.3 * sin(uTime * 0.7 + vSeed * 40.0));
  #endif

  gl_FragColor = vec4(throughWater(color, direction, d), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = max(dither(gl_FragColor.rgb), 0.0);
}
