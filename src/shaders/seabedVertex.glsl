varying vec3 vWorld;
varying vec3 vNormalWorld;

const float SLOPE = 0.0343; // matches route.ts

// The seabed falls away along the route; matches stationDepth() in route.ts.
float floorLevel(float z) {
  return -31.5 + SLOPE * min(z + 175.0, 0.0) - 34.0 * (1.0 - smoothstep(-716.0, -672.0, z));
}

float terrain(vec2 p) {
  float height = valueNoise(p * 0.021) * 9.0 + valueNoise(p * 0.067 + 9.0) * 3.2
               + valueNoise(p * 0.21 + 3.0) * 0.9;
  // The walls of a canyon keep the route enclosed, unevenly.
  // Projects lie in a second one, beside it (PROJECT_X in route.ts).
  float wall = abs(p.x - 900.0 * step(450.0, p.x) + 18.0 * sin(p.y * 0.013)) + (valueNoise(p * 0.03 + 40.0) - 0.5) * 40.0;
  height += smoothstep(48.0, 110.0, wall) * (18.0 + 26.0 * valueNoise(p * 0.017 + 70.0));
  return floorLevel(p.y) + height - 7.0;
}

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  float e = 0.9;
  world.y = terrain(world.xz);
  vNormalWorld = vec3(world.y - terrain(world.xz + vec2(e, 0.0)), e, world.y - terrain(world.xz + vec2(0.0, e)));
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
