varying vec3 vDirection;

void main() {
  vec3 direction = normalize(vDirection);
  if (lensDepth(direction) > 0.0) {
    gl_FragColor = vec4(waterBody(direction), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb = dither(gl_FragColor.rgb);
    return;
  }
  vec3 color = skyColor(direction, 0.0);

  // Thin cloud banks, stretched along the horizon, veil the glow.
  float elevation = max(direction.y, 0.0);
  vec2 p = vec2(atan(direction.x, -direction.z) * 5.0, elevation * 26.0);
  p.x += uTime * 0.006;
  float cloud = valueNoise(p) * 0.5
              + valueNoise(p * 2.1 + 4.7) * 0.27
              + valueNoise(p * 4.3 - uTime * 0.01) * 0.15
              + valueNoise(p * 8.9 + 9.1) * 0.08;
  cloud = smoothstep(0.34, 0.72, cloud) * smoothstep(0.015, 0.09, elevation);
  color *= 1.0 - 0.62 * cloud;

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = dither(gl_FragColor.rgb);
}
