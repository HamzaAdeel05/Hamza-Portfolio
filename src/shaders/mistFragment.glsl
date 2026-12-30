// A drifting bank of sea mist, lit from behind by the horizon glow.
uniform float uTime;
uniform float uSeed;
uniform float uOpacity;

varying vec2 vUv;
varying vec3 vWorldPosition;

void main() {
  vec3 direction = normalize(vWorldPosition - cameraPosition);
  vec2 p = vec2(vUv.x * 60.0 + uSeed + uTime * 0.02, vUv.y * 2.2 - uTime * 0.008);
  float density = valueNoise(p) * 0.55
                + valueNoise(p * 2.3 + uSeed) * 0.3
                + valueNoise(p * 5.1 - uTime * 0.03) * 0.15;
  density = smoothstep(0.25, 0.85, density);
  density *= smoothstep(0.0, 0.22, vUv.y) * pow(1.0 - vUv.y, 2.0);

  vec3 light = skyColor(normalize(vec3(direction.x, 0.02, direction.z)), 0.4);
  gl_FragColor = vec4(light * 1.25, density * uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
