// What the glass does to the picture while it passes through the surface:
// the submerged part is refracted (it looks nearer), the waterline bends
// light around itself, and water runs off the lens for a moment afterwards.
uniform sampler2D uPicture;
uniform float uWet;
varying vec2 vUv;
varying vec3 vDirection;

void main() {
  float depth = lensDepth(vDirection);
  float below = smoothstep(-0.004, 0.004, depth);
  vec2 uv = vUv;

  float settling = exp(-max(uDepth, 0.0) / 3.2);
  uv = mix(uv, 0.5 + (uv - 0.5) * (1.0 - 0.15 * settling), below);

  // Turbulence close under the surface.
  vec2 churn = vec2(
    valueNoise(vUv * vec2(5.0, 7.0) + vec2(uTime * 0.9, uTime * 0.4)),
    valueNoise(vUv * vec2(7.0, 5.0) + vec2(11.0 - uTime * 0.5, uTime * 0.8))) - 0.5;
  uv += churn * 0.034 * below * settling;

  // A film of water sliding down the glass.
  float film = valueNoise(vec2(vUv.x * 13.0, vUv.y * 2.2 + uTime * 1.7))
             * valueNoise(vec2(vUv.x * 31.0 + 5.0, vUv.y * 5.0 + uTime * 2.6));
  uv += (film - 0.25) * vec2(0.03, 0.075) * uWet;

  // The meniscus: water clinging to the dome along the line.
  float gap = depth / 0.055;
  float cling = abs(uDepth) < CROSSING ? exp(-gap * gap) : 0.0;
  uv.y += cling * 0.075 * sign(depth);

  vec3 color = texture2D(uPicture, clamp(uv, 0.001, 0.999)).rgb;
  float line = abs(uDepth) < CROSSING ? exp(-pow((depth - 0.012) / 0.011, 2.0)) : 0.0;
  float edge = abs(uDepth) < CROSSING ? exp(-pow((depth + 0.012) / 0.016, 2.0)) : 0.0;
  color *= 1.0 - 0.7 * edge;
  color += line * (vec3(0.10, 0.22, 0.32) + color * 1.2);
  gl_FragColor = vec4(color, 1.0);
}
