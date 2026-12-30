// The same light as the HA mark: icy where it is strong, blue as it fades.
uniform float uPresence;

varying float vGlow;
varying vec3 vNormalLocal;
varying float vDepth;
varying vec3 vWorld;

void main() {
  float front = 0.25 + 0.75 * smoothstep(-0.2, 0.9, vNormalLocal.z);
  float glow = max(vGlow, 0.0);
  vec3 blue = vec3(0.03, 0.15, 0.36);
  vec3 ice = vec3(0.74, 0.92, 1.0);
  vec3 color = mix(blue, ice, smoothstep(0.15, 0.95, glow)) * glow * (0.35 + 1.25 * glow) * front;
  color *= mix(0.35, 1.0, smoothstep(-130.0, 10.0, vDepth));

  color *= uPresence;
  if (vWorld.y < 0.0) {
    vec3 toPixel = vWorld - cameraPosition;
    float d = length(toPixel);
    // Bright enough to carry through the water, and dappled near the surface.
    color *= 2.1 * mix(vec3(1.0), uWaterTint / vec3(0.4, 0.8, 1.15), 0.5);
    color *= 1.0 + 1.3 * caustic(vWorld, 1.0) * exp(vWorld.y / 16.0);
    color = throughWater(color, toPixel / d, d * 0.36);
  }
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
