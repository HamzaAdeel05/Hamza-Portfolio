// Analytic night sky, shared by the backdrop and the water's reflections so
// the two always match.
uniform vec3 uLightDirection;
uniform vec3 uLightColor;
uniform vec3 uHazeColor;
uniform vec3 uZenithColor;

// 1 when facing the light along the horizon, 0 when facing away.
float lightAzimuth(vec3 direction) {
  vec2 d = normalize(direction.xz + 1e-5);
  return 0.5 + 0.5 * dot(d, normalize(uLightDirection.xz));
}

// `blur` widens the lobes, approximating a reflection off rougher water.
vec3 skyColor(vec3 direction, float blur) {
  float elevation = max(direction.y, 0.0);
  float azimuth = lightAzimuth(direction);

  float band = exp(-elevation * mix(8.0, 5.0, blur));
  float glow = exp(-elevation * mix(17.0, 9.0, blur)) * pow(azimuth, 14.0);
  float halo = pow(max(dot(direction, uLightDirection), 0.0), mix(110.0, 40.0, blur));

  vec3 color = uZenithColor;
  color += uHazeColor * band * (0.12 + 0.88 * pow(azimuth, 5.0));
  color += uLightColor * (glow * 0.10 + halo * mix(0.16, 0.10, blur));
  return color;
}

// Hides banding, which is very visible in gradients this dark.
vec3 dither(vec3 color) {
  float n = hash21(gl_FragCoord.xy) + hash21(gl_FragCoord.xy + 17.3) - 1.0;
  return color + n / 255.0;
}
