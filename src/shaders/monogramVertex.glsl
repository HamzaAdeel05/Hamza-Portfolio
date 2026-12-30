attribute float aEdge;

varying vec3 vLocal;
varying vec3 vLocalNormal;
varying float vEdge;

void main() {
  vLocal = position;
  vLocalNormal = normal;
  vEdge = aEdge;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
