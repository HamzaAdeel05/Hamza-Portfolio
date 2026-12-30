// Haze behind the stage: drifting smoke that only its light makes visible,
// plus a tight halo that follows the mark's own shape.
varying vec2 vOffset;
varying vec3 vWorld;

void main() {
  // Light above the surface has no haze below it, and the other way round.
  if (vWorld.y * uStagePosition.y < 0.0) discard;
  float reach = length(vOffset / vec2(52.0, 30.0));
  if (reach >= 1.0) discard; // faded out completely, see below
  vec2 p = vOffset * 0.11;
  float t = uTime * 0.035;
  vec2 warp = vec2(valueNoise(p + t), valueNoise(p + 5.2 - t)) * 1.4;
  float smoke = valueNoise(p * 1.3 + warp + vec2(t, -t * 0.6)) * 0.55
              + valueNoise(p * 2.9 + warp * 1.6 - t) * 0.3
              + valueNoise(p * 6.1 + warp * 2.0) * 0.15;
  smoke = smoothstep(0.22, 0.85, smoke);
  vec3 color = stageHaze(vOffset) * (0.25 + 1.9 * smoke);

  // Rotated taps hide the blockiness of the small mip levels.
  vec3 halo = vec3(0.0);
  float turn = hash21(gl_FragCoord.xy) * 6.2832;
  for (int i = 0; i < 6; i++) {
    float angle = turn + float(i) * 1.0472;
    vec2 tap = vec2(cos(angle), sin(angle));
    halo += sampleStage(vOffset + tap * 0.35, 3.0).rgb * 0.55;
    halo += sampleStage(vOffset + tap * 1.1, 4.5).rgb * 0.45;
  }
  color += halo / 6.0 * vec3(0.05, 0.135, 0.21);

  if (vWorld.y < 0.0) color *= 1.5 * extinction(distance(vWorld, cameraPosition) * 0.45);

  // Nothing may be left at the quad's border.
  color *= smoothstep(1.0, 0.6, reach);

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = max(dither(gl_FragColor.rgb), 0.0);
}
