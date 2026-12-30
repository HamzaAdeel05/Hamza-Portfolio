// Mirrors waveHeight() in waves.ts. WAVE_* constants are injected as defines.
uniform float uTime;
uniform float uWavePhase[WAVE_COUNT]; // how far each wave has travelled
uniform vec4 uWaves[WAVE_COUNT]; // direction.xy, wavenumber, amplitude

const float WAVE_MEAN = 0.4658;

float wavePhase(vec2 p, vec4 wave, int i) {
  return dot(wave.xy, p) * wave.z - uWavePhase[i];
}

// exp(sin) gives sharp crests and wide troughs. x = height, y = derivative.
vec2 waveShape(float phase) {
  float height = exp(sin(phase) - 1.0);
  return vec2(height, height * cos(phase));
}
