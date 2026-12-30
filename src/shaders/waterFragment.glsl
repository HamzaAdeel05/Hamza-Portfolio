uniform sampler2D uRipples;
uniform float uRippleTexel;
uniform vec3 uRippleRegion; // centre x, centre z, size (m)
uniform vec3 uDeepColor;
uniform vec3 uScatterColor;
uniform vec3 uFillColor;

const vec3 REFLECTION_GAIN = vec3(0.95, 1.3, 1.6);

varying vec3 vWorldPosition;
varying float vHeight;

// Sums every wave's slope. Waves too fine for the current pixel are removed
// from the normal and returned as variance (z), which roughens the surface
// instead of making it shimmer.
vec3 surfaceSlope(vec2 p) {
  vec2 dx = dFdx(p);
  vec2 dy = dFdy(p);

  // Gusts: patches of ruffled water between calmer slicks.
  float gust = valueNoise(p * 0.045 + uTime * 0.05) * 0.65
             + valueNoise(p * 0.16 - uTime * 0.07) * 0.35;
  gust = mix(0.25, 1.3, smoothstep(0.2, 0.8, gust));

  // Bends the fine waves so their crests never line up into a weave.
  vec2 bend = vec2(valueNoise(p * 0.45), valueNoise(p * 0.45 + 31.4)) * 0.75
            + vec2(valueNoise(p * 1.9 + 7.7), valueNoise(p * 1.9 + 53.2)) * 0.1;

  vec2 slope = vec2(0.0);
  float variance = 0.0;
  for (int i = 0; i < WAVE_COUNT; i++) {
    if (i == GEOMETRY_WAVES) p += bend;
    vec4 wave = uWaves[i];
    float detail = i < GEOMETRY_WAVES ? 1.0 : gust;
    float steepness = wave.w * wave.z * detail;

    float footprint = (abs(dot(wave.xy, dx)) + abs(dot(wave.xy, dy))) * wave.z;
    if (footprint > 2.6) {
      // Most fine waves in the distance end here, before the costly part.
      variance += steepness * steepness * 0.11;
      continue;
    }
    float visible = 1.0 - smoothstep(0.7, 2.6, footprint);

    vec2 shape = waveShape(wavePhase(p, wave, i));
    slope += wave.xy * shape.y * steepness * visible;
    variance += steepness * steepness * 0.11 * (1.0 - visible * visible);
    p -= wave.xy * shape.y * wave.w * WAVE_DRAG;
  }
  return vec3(slope, variance);
}

vec2 rippleSlope(vec2 p) {
  vec2 uv = (p - uRippleRegion.xy) / uRippleRegion.z + 0.5;
  vec2 border = min(uv, 1.0 - uv);
  float inside = smoothstep(0.0, 0.05, min(border.x, border.y));
  if (inside <= 0.0) return vec2(0.0);

  float left = texture2D(uRipples, uv - vec2(uRippleTexel, 0.0)).r;
  float right = texture2D(uRipples, uv + vec2(uRippleTexel, 0.0)).r;
  float near = texture2D(uRipples, uv - vec2(0.0, uRippleTexel)).r;
  float far = texture2D(uRipples, uv + vec2(0.0, uRippleTexel)).r;
  return vec2(right - left, far - near) * inside
       / (2.0 * uRippleTexel * uRippleRegion.z);
}

// The surface seen from inside the water. Straight up, a round window opens
// onto the sky and whatever shines there; beyond it, the surface is a mirror.
vec3 undersideColor(vec3 incoming, vec3 surface, float viewDistance) {
  vec2 slope = surface.xy + rippleSlope(vWorldPosition.xz);
  vec3 normal = normalize(vec3(slope.x, -1.0, slope.y)); // towards the viewer
  float facing = max(dot(-incoming, normal), 0.0);
  float cone = 0.008 + sqrt(surface.z) * 0.7;
  vec3 haze;

  vec3 mirrored = reflect(incoming, normal);
  mirrored.y = -abs(mirrored.y);
  // The lit subject is either above the surface or below it, never both.
  bool sunken = uStagePosition.y < 0.0;
  vec4 below = vec4(0.0);
  haze = vec3(0.0);
  if (sunken) below = traceStage(vWorldPosition, mirrored, cone, haze);
  vec3 reflection = (waterBody(mirrored) * 1.5 + haze) * (1.0 - below.a) + below.rgb * vec3(0.6, 1.0, 1.2);

  vec3 color = reflection;
  vec3 refracted = refract(incoming, normal, 1.333);
  float out_ = 1.777 * (1.0 - facing * facing); // over 1: total reflection
  float window = 1.0 - smoothstep(0.86, 1.0, out_);
  if (window > 0.0) {
    vec4 above = vec4(0.0);
    haze = vec3(0.0);
    if (!sunken) above = traceStage(vWorldPosition, refracted, cone, haze);
    vec3 sky = vec3(0.012, 0.036, 0.055) * uSurfaceLight * (0.35 + 0.65 * refracted.y)
             + skyColor(refracted, 0.3)
             // Dies away towards the plane it is measured on, or its edge would show.
             + haze * 3.0 * smoothstep(0.0, 22.0, vWorldPosition.z - uStagePosition.z);
    vec3 transmitted = sky * (1.0 - above.a) + above.rgb * vec3(0.8, 1.15, 1.35);
    color = mix(reflection, transmitted, window * (sunken ? 1.0 : 1.0 - 0.9 * pow(1.0 - facing, 5.0)));
  }
  // Crests act as lenses and gather light.
  float gather = smoothstep(0.02, 0.3, length(slope)) * exp(-uDepth / 14.0);
  color += vec3(0.006, 0.02, 0.03) * gather * uSurfaceLight;
  color = mix(color, waterBody(incoming), smoothstep(19.0, 30.0, uDepth));
  return throughWater(color, incoming, viewDistance);
}

void main() {
  vec3 toCamera = cameraPosition - vWorldPosition;
  float viewDistance = length(toCamera);
  vec3 view = toCamera / viewDistance;
  // Inside the lens dome there is no water to see.
  if (viewDistance < DOME && abs(uDepth) < CROSSING) discard;

  vec3 surface = surfaceSlope(vWorldPosition.xz);
  if (!gl_FrontFacing) {
    gl_FragColor = vec4(undersideColor(-view, surface, viewDistance), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb = max(dither(gl_FragColor.rgb), 0.0);
    return;
  }
  vec2 slope = surface.xy + rippleSlope(vWorldPosition.xz);
  float variance = surface.z + 0.0011;
  float roughness = sqrt(variance);

  // At grazing angles only facets tilted towards the viewer are visible.
  vec2 visibleSlope = slope - view.xz * roughness * 0.8;
  // Facets leaning away are progressively hidden behind the wave in front:
  // ease their tilt towards the visible limit, and darken them.
  vec2 viewHeading = normalize(view.xz + 1e-5);
  float limit = 0.55 * max(view.y, 0.01) / max(length(view.xz), 1e-3);
  float away = max(dot(visibleSlope, viewHeading), 0.0);
  visibleSlope += viewHeading * (limit * (1.0 - exp(-away / limit)) - away);
  float shadowing = mix(1.0, 0.3, smoothstep(0.5, 2.5, away / limit));

  vec3 normal = normalize(vec3(-visibleSlope.x, 1.0, -visibleSlope.y));
  float facing = max(dot(normal, view), 0.03);

  float fresnel = 0.035 + 0.965 * pow(1.0 - facing, 5.0);
  fresnel *= (1.0 - 0.9 * roughness) * shadowing;

  // Environment reflection. Rays that would hit the water again are folded up.
  vec3 reflected = reflect(-view, normal);
  reflected.y = abs(reflected.y);
  float blur = clamp(roughness * 4.0, 0.0, 1.0);
  reflected = normalize(reflected);
  vec3 reflection = skyColor(reflected, blur);
  // Moonlit upper cloud, out of frame. It gives the near water, which mirrors
  // the darkest part of the sky, enough light to show its shape.
  float fill = max(dot(reflected, normalize(vec3(uLightDirection.x, 0.5, uLightDirection.z))), 0.0);
  reflection += uFillColor * pow(fill, 10.0);

  // The stage and the haze it lights. Only waves too fine to be drawn blur
  // them; the drawn ones already bend them into fragments.
  vec3 haze;
  vec4 light = traceStage(vWorldPosition, reflected, 0.006 + sqrt(surface.z), haze);
  // Dies away towards the viewer; closer in as the camera comes down.
  light *= smoothstep(3.0, 13.0, viewDistance / clamp(-uDepth / 1.5, 0.15, 1.0));
  reflection = (reflection + haze * 2.6) * (1.0 - light.a) + light.rgb * REFLECTION_GAIN;

  // Light glitter: probability that a facet mirrors the light to the viewer.
  vec3 halfway = normalize(uLightDirection + view);
  vec2 needed = -halfway.xz / max(halfway.y, 0.05);
  vec2 offset = needed - slope;
  // The light is a wide, hazy source, so its lobe is softer than the mirror's.
  float spread = variance + 0.0016;
  float facets = exp(-dot(offset, offset) / (2.0 * spread)) / (6.2832 * spread);
  float specularFresnel = 0.02 + 0.98 * pow(1.0 - max(dot(halfway, view), 0.0), 5.0);
  float specular = facets * specularFresnel
                 / (4.0 * pow(max(halfway.y, 0.1), 4.0) * max(view.y, 0.06));
  specular *= 0.035;
  vec3 highlight = uLightColor * specular / (1.0 + specular * 0.9); // soft shoulder

  // Faint light transmitted through crests facing the horizon glow.
  float crest = smoothstep(-0.1, 0.75, vHeight);
  float towardsLight = pow(max(dot(-view.xz, normalize(uLightDirection.xz)), 0.0), 3.0);
  vec3 body = uDeepColor + uScatterColor * crest * (0.25 + 0.75 * towardsLight);

  vec3 color = body * (1.0 - fresnel) + reflection * fresnel + highlight;

  // Distance haze takes the colour of the sky at the horizon behind it.
  vec3 horizon = skyColor(normalize(vec3(-view.x, 0.012, -view.z)), 0.0);
  float distanceHaze = 1.0 - exp(-pow(viewDistance * 0.0032, 1.3));
  color = mix(color, horizon * 0.8, distanceHaze * 0.92);

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = dither(gl_FragColor.rgb);
}
