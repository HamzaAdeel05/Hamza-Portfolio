attribute float aSeed;
varying vec3 vWorld;
varying vec3 vNormalWorld;
varying vec3 vLocal;
varying vec3 vSize;
varying float vSeed;

void main() {
  vLocal = position;
  vSeed = aSeed;
  vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vec4 world = instanceMatrix * vec4(position, 1.0);
  vNormalWorld = mat3(instanceMatrix) * (normal / (vSize * vSize));
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
