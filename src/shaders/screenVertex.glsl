varying vec2 vUv;
varying vec3 vDirection;

void main() {
  vUv = uv;
  vec4 view = inverse(projectionMatrix) * vec4(position.xy, 1.0, 1.0);
  vDirection = transpose(mat3(viewMatrix)) * (view.xyz / view.w);
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
