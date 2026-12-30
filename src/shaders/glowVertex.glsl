varying vec2 vOffset; // metres from the stage's centre
varying vec3 vWorld;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vOffset = world.xy - modelMatrix[3].xy;
  gl_Position = projectionMatrix * viewMatrix * world;
}
