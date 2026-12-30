varying vec3 vDirection;

void main() {
  vDirection = position;
  // Rotation only: the sky never gets closer. z = w pins it to the far plane.
  vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = clip.xyww;
}
