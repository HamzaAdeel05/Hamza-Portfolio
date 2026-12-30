// Drift is computed entirely here; the buffers never change after upload.
uniform float uTime;
uniform float uUnderwater; // 0 = spray in the air, 1 = drifting snow
uniform float uPixelsPerUnit; // drawing-buffer height / (2 * tan(fov / 2))
attribute vec4 aSeed;

varying float vAlpha;

void main() {
  vec3 p = position;
  // An endless field: motes left behind reappear ahead.
  p.z = cameraPosition.z - 25.0 + mod(position.z - cameraPosition.z, 30.0);
  if (uUnderwater > 0.5) {
    // Below, the field surrounds the camera in every direction.
    p.x = cameraPosition.x - 17.0 + mod(position.x - cameraPosition.x, 34.0);
    p.y = cameraPosition.y - 9.0 + mod(position.y * 7.3 - uTime * 0.05 - cameraPosition.y, 18.0);
  }
  float t = uTime * (0.05 + aSeed.x * 0.08);
  p.x += sin(t + aSeed.y * 6.2832) * 1.2 + sin(t * 2.3 + aSeed.z * 6.2832) * 0.3;
  p.y += sin(t * 1.4 + aSeed.w * 6.2832) * 0.35;
  p.z += cos(t * 0.8 + aSeed.z * 6.2832) * 0.9;

  vec4 viewPosition = viewMatrix * modelMatrix * vec4(p, 1.0);
  float depth = -viewPosition.z;
  gl_Position = projectionMatrix * viewPosition;

  float size = mix(0.016, 0.045, aSeed.x * aSeed.x) * uPixelsPerUnit / max(depth, 0.1);
  gl_PointSize = clamp(size, 1.5, 14.0);

  // Snow thickens on the way down. In the deepest water, a few motes glow.
  float down = clamp(-cameraPosition.y / 55.0, 0.0, 1.0);
  float share = uUnderwater > 0.5 ? mix(0.4, 1.0, down) : 0.58;
  float alive = step(0.965, aSeed.z) * down * pow(0.5 + 0.5 * sin(uTime * 0.5 + aSeed.y * 50.0), 3.0) * uUnderwater;
  gl_PointSize *= 1.0 + 1.6 * alive;

  float twinkle = 0.6 + 0.4 * sin(uTime * (0.3 + aSeed.y * 0.5) + aSeed.w * 40.0);
  vAlpha = twinkle * smoothstep(0.8, 3.0, depth) * (1.0 - smoothstep(18.0, 34.0, depth));
  // Nothing drifts through the surface.
  vAlpha *= uUnderwater > 0.5 ? smoothstep(0.0, 0.4, -p.y) * 1.25 : smoothstep(0.0, 0.4, p.y);
  vAlpha *= step(aSeed.w, share) * (1.0 + 2.2 * alive);
  // Points are never smaller than 1.5px, so fade the ones that should be.
  vAlpha *= clamp(size / 1.5, 0.25, 1.0);
}
