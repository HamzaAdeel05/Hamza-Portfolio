varying vec3 vWorldPosition;
varying float vHeight;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);

  // Cells grow with distance; drop waves the mesh can no longer represent.
  float cellSize = distance(world.xz, cameraPosition.xz) * 0.04;

  vec2 p = world.xz;
  float height = 0.0;
  for (int i = 0; i < GEOMETRY_WAVES; i++) {
    vec4 wave = uWaves[i];
    vec2 shape = waveShape(wavePhase(p, wave, i));
    float wavelength = 6.2832 / wave.z;
    float weight = 1.0 - smoothstep(0.2, 0.5, cellSize / wavelength);
    height += (shape.x - WAVE_MEAN) * wave.w * weight;
    p -= wave.xy * shape.y * wave.w * WAVE_DRAG;
  }

  world.y += height;
  vHeight = height;
  vWorldPosition = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
