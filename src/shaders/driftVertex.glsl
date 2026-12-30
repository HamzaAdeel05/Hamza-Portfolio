// Fragments of glass hanging in the water around the route. They are fixed in
// the world and repeat far outside the view, so there is always some ahead.
uniform float uTime;
attribute vec3 aPlace;
attribute vec4 aSeed;
varying vec3 vWorld;
varying vec3 vNormalWorld;

const vec3 BOX = vec3(84.0, 40.0, 96.0);

vec3 rotate(vec3 v, vec3 axis, float a) {
  return v * cos(a) + cross(axis, v) * sin(a) + axis * dot(axis, v) * (1.0 - cos(a));
}

void main() {
  vec3 centre = cameraPosition + vec3(0.0, 0.0, -38.0);
  vec3 place = aPlace * BOX;
  // Buoyancy: each has its own weight, so its own slow rise and fall.
  float pace = 0.05 + 0.13 * aSeed.x;
  place += vec3(sin(uTime * pace + aSeed.y * 40.0) * 1.7,
                sin(uTime * pace * 1.37 + aSeed.z * 40.0) * 1.1 + 0.4 * sin(uTime * pace * 3.1 + aSeed.w * 9.0),
                cos(uTime * pace * 0.81 + aSeed.w * 40.0) * 1.4);
  vec3 offset = mod(place - centre + BOX * 0.5, BOX) - BOX * 0.5;
  vec3 p = centre + offset;

  // Shrink to nothing at the edges of the box, by the surface and at the lens.
  vec3 edge = 1.0 - smoothstep(0.38, 0.5, abs(offset) / BOX);
  float size = mix(0.16, 0.62, aSeed.w * aSeed.w * aSeed.w) * edge.x * edge.y * edge.z
             * smoothstep(0.6, 3.0, -p.y) * smoothstep(7.0, 13.0, distance(p, cameraPosition));

  vec3 axis = normalize(aSeed.xyz - 0.5 + vec3(0.01, 0.3, 0.02));
  float angle = aSeed.y * 6.2832 + uTime * (0.04 + 0.13 * aSeed.z);
  vec3 shape = vec3(1.0, 0.35 + 1.5 * aSeed.x, 0.2 + 0.3 * aSeed.y);
  vNormalWorld = rotate(normalize(normal / shape), axis, angle);
  vWorld = p + rotate(position * shape, axis, angle) * size;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}
