// A tiling web of focused light, drawn once per frame and shared by the
// seabed, the ruins, the shards and the light shafts.
uniform float uTime;
varying vec2 vUv;

void main() {
  const float TAU = 6.28318530718;
  vec2 p = mod(vUv * TAU, TAU) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float t = uTime * 0.35 + 23.0;
  for (int n = 0; n < 4; n++) {
    float s = t * (1.0 - 3.5 / float(n + 1));
    i = p + vec2(cos(s - i.x) + sin(s + i.y), sin(s - i.y) + cos(s + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + s) / 0.005), p.y / (cos(i.y + s) / 0.005)));
  }
  c = 1.17 - pow(c / 4.0, 1.4);
  gl_FragColor = vec4(vec3(clamp(pow(abs(c), 8.0), 0.0, 1.0)), 1.0);
}
