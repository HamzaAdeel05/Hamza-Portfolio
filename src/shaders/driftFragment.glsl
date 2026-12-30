// Clear glass: the water behind it, bent, and light caught on its edges.
varying vec3 vWorld;
varying vec3 vNormalWorld;

void main() {
  vec3 toPixel = vWorld - cameraPosition;
  float d = length(toPixel);
  vec3 direction = toPixel / d;
  vec3 normal = normalize(vNormalWorld);
  if (dot(normal, direction) > 0.0) normal = -normal;

  float facing = -dot(normal, direction);
  float fresnel = 0.04 + 0.96 * pow(1.0 - facing, 4.0);
  vec3 bent = waterBody(refract(direction, normal, 0.86));
  vec3 mirrored = reflect(direction, normal);
  float above = exp(vWorld.y / 26.0) * uSurfaceLight;

  vec3 color = bent * 2.6;
  color += uWaterTint * vec3(0.20, 0.30, 0.36) * fresnel * (0.45 + 1.2 * above);
  color += uWaterTint * vec3(0.9, 1.25, 1.45) * pow(max(mirrored.y, 0.0), 8.0) * (0.12 + above);
  color += uWaterTint * vec3(0.05, 0.08, 0.1) * caustic(vWorld, 1.0) * above * max(normal.y, 0.0);
  // The structures light them too.
  vec3 toStage = uStagePosition - vWorld;
  float r = length(toStage);
  if (uStagePosition.y < 0.0)
    color += uHazePower * uWaterTint * vec3(0.45, 0.85, 1.0)
           * (pow(max(dot(mirrored, toStage / r), 0.0), 6.0) + 0.15 * fresnel) / (1.0 + r * r / 500.0);

  gl_FragColor = vec4(throughWater(color, direction, d * 0.6), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = max(dither(gl_FragColor.rgb), 0.0);
}
