// A luminous solid: icy-white faces, sides that fall off into electric blue.
// Values above 1 are intentional; the water's reflection needs real intensity.
uniform float uMonogramPower;

varying vec3 vLocal;
varying vec3 vLocalNormal;
varying float vEdge;

void main() {
  float height = smoothstep(-1.8, 1.95, vLocal.y);
  float front = smoothstep(0.95, 1.0, vLocalNormal.z);

  vec3 face = mix(vec3(0.62, 0.87, 1.0) * 1.7, vec3(0.82, 0.94, 1.0) * 2.5, height);

  // Light bleeds from the face along the sides and dies towards the back.
  float depth = smoothstep(-0.65, 0.65, vLocal.z);
  vec3 side = mix(vec3(0.004, 0.02, 0.06), vec3(0.10, 0.42, 1.0), depth * depth);

  vec3 color = mix(side, face, front);
  color = mix(color, vec3(0.9, 0.97, 1.0) * 2.6, vEdge * step(0.0, vLocalNormal.z));

  gl_FragColor = vec4(color * uMonogramPower, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
