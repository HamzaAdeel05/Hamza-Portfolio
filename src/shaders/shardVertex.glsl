// Every shard knows where it was and where it is going; the morph between the
// two, and each formation's own movement, happen here.
#define MOTION_TURN 1
#define MOTION_VOICE 2
#define MOTION_BARS 3
#define MOTION_ROLL 4
#define MOTION_STREAM 5
#define MOTION_DIAL 6
#define MOTION_LIGHTS 7
#define MOTION_FACE 8
#define MOTION_CONFLUENCE 9
#define MOTION_QUEUE 10
#define MOTION_LIFT 11
#define MOTION_DRIFT 12
#define MOTION_REEL 13
#define MOTION_EYE 14
#define MOTION_BRACES 15
#define MOTION_LETTER 16
#define LIGHTS 12          // as many as LANTERNS in formations.ts

uniform float uTime;
uniform float uMorph;     // 0 = old formation, 1 = new
uniform int uFromMotion;
uniform int uToMotion;
uniform float uLoose;     // 0 = assembled, 1 = scattered
uniform float uFromParam; // live value from each scene's exhibit
uniform float uToParam;
uniform vec2 uTurn;       // the whole structure, turned to face the pointer
uniform float uFocus;     // group singled out, or -1
uniform vec4 uFromOrigin; // station in the world, and scale
uniform vec4 uToOrigin;
uniform float uKindle;     // how many of the overview's lights are on, 0 to 1
uniform vec3 uLanterns[LIGHTS];
uniform float uLit[LIGHTS];   // how far each has unfolded

attribute vec4 aFromPlace, aFromSize, aFromSpin;
attribute vec4 aToPlace, aToSize, aToSpin;
attribute vec3 aSeed;     // random, from flow, to flow

varying float vGlow;
varying vec3 vNormalLocal;
varying float vDepth;
varying vec3 vWorld;

vec3 spin(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}

vec3 turnY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

vec3 turnX(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
}

vec3 turnZ(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z);
}

// Vertex position of this shard in one formation, including its movement.
vec3 pose(int motion, vec4 place, vec4 size, vec4 q, float flow, float param, out vec3 n, out float glow) {
  vec3 centre = place.xyz;
  vec3 scale = size.xyz;
  glow = place.w;

  if (motion == MOTION_VOICE) {
    float a = atan(centre.y, centre.x);
    float r = length(centre.xy);
    float wave = sin(a * 5.0 + uTime * 2.1 - r) * sin(a * 11.0 - uTime * 3.4)
               + 0.6 * sin(a * 23.0 + uTime * 6.0);
    float level = 0.16 + param * 1.15;
    scale.x *= 0.3 + abs(wave) * level;
    glow *= 0.45 + 0.55 * min(abs(wave) * level + param * 0.4, 1.0);
  } else if (motion == MOTION_BARS) {
    float beat = 1.0 + 0.10 * sin(uTime * 0.8 + centre.x * 0.5 + centre.z * 0.3);
    float grow = beat * mix(0.45, 1.25, param);
    float base = -9.5;
    centre.y = base + (centre.y - base) * grow;
    if (scale.y > 0.5) scale.y *= grow;
  } else if (motion == MOTION_STREAM && flow > 0.0) {
    // Scattered on the way in, sorted into lanes on the way out.
    float t = fract(aSeed.x + uTime * 0.035 * (0.7 + 0.6 * fract(aSeed.x * 17.0)));
    float order = smoothstep(0.12, 0.8, t);
    float lane = (floor(fract(aSeed.x * 31.0) * 9.0) - 4.0) * 0.72;
    centre = vec3(-17.0 + flow * t, mix(centre.y, lane, order), mix(centre.z, 0.0, order));
    glow *= smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.92, t) * mix(0.55, 1.0, order);
    q = normalize(mix(vec4(0.0, 0.0, sin(aSeed.x * 40.0) * 0.4, 1.0), vec4(0.0, 0.0, 0.0, 1.0), order));
    flow = 0.0;
  } else if (motion == MOTION_LIGHTS && size.w > -0.5) {
    // Folded up, a project is a point of light. Chosen, it opens.
    int g = int(size.w + 0.5);
    float lit = uLit[g];
    vec3 offset = centre - uLanterns[g];
    float open = lit * lit * (3.0 - 2.0 * lit);
    offset = turnY(offset, (1.0 - open) * 2.6 + sin(uTime * 0.3) * 0.18 * open);
    vec3 folded = normalize(offset + 0.001) * (0.12 + 0.3 * fract(aSeed.x * 31.0));
    centre = uLanterns[g] + mix(folded, offset * 0.64, open);
    scale = mix(vec3(0.14, 0.05, 0.05), scale * 0.7, open);
    float on = smoothstep(0.0, 0.06, uKindle * 1.06 - size.w / float(LIGHTS));
    float flare = on * (1.0 - smoothstep(0.0, 0.25, uKindle * 1.06 - size.w / float(LIGHTS) - 0.06));
    glow = on * (mix(1.0 + 0.2 * sin(uTime * 0.7 + size.w * 2.0), glow, open) + flare);
  } else if (motion == MOTION_FACE && size.w > -0.5) {
    // Thought, passing over the face.
    glow *= 0.72 + 0.5 * pow(0.5 + 0.5 * sin(centre.y * 0.55 - uTime * 1.1 + centre.x * 0.2), 6.0);
  } else if (motion == MOTION_CONFLUENCE && flow > 0.0) {
    // From all around, inwards and down, into one current.
    float t = fract(aSeed.x * 7.3 + uTime * 0.028);
    float r = length(centre.xz) * pow(1.0 - t, 1.5) + 0.35 + 0.8 * fract(aSeed.x * 53.0) * t;
    float a = atan(centre.z, centre.x) + 5.2 * t * t + uTime * 0.05;
    centre = vec3(cos(a) * r, mix(centre.y, -13.0, smoothstep(0.35, 1.0, t)) - 1.5 * t, sin(a) * r);
    q = vec4(0.0, sin(-0.5 * a - 0.785), 0.0, cos(-0.5 * a - 0.785));
    scale.x *= 1.0 + 2.2 * t;
    glow *= smoothstep(0.0, 0.1, t) * smoothstep(1.0, 0.9, t) * mix(0.4, 1.15, t);
    flow = 0.0;
  } else if (motion == MOTION_QUEUE && flow > 0.0) {
    // One place forward for every email that has been sent.
    float along = mod(place.x + param * 5.2 + 26.0, flow) - 26.0;
    float shift = along - place.x;
    centre.x += shift;
    float sent = smoothstep(2.0, 16.0, along);
    centre.y += sent * sent * 9.0;
    centre.z -= sent * 8.0;
    glow *= smoothstep(-26.0, -20.0, along) * (1.0 - smoothstep(14.0, 25.0, along)) * mix(0.5, 1.25, smoothstep(-3.0, 1.5, along));
    flow = 0.0;
  } else if (motion == MOTION_LIFT && size.w > 0.5) {
    // The answers come away from the paper they were written on.
    float late = clamp(param * 1.5 - fract(size.w * 0.137) * 0.5, 0.0, 1.0);
    late = late * late * (3.0 - 2.0 * late);
    centre.z += late * (6.0 + 2.0 * fract(size.w * 0.37));
    centre.x += late * 2.0 * sin(size.w * 2.4);
    glow *= 1.0 + 0.7 * late;
  } else if (motion == MOTION_REEL && flow > 0.0) {
    // Film, running along a slow spiral.
    const float R = 10.5;
    float along = mod(place.x + uTime * 1.1, flow) - flow * 0.5;
    float a = along / R;
    centre = vec3(sin(a) * (R + place.z), place.y + along * 0.17, cos(a) * (R + place.z));
    q = vec4(0.0, sin(a * 0.5), 0.0, cos(a * 0.5));
    glow *= smoothstep(0.5, 0.36, abs(along) / flow) * mix(0.35, 1.0, smoothstep(-R, R, centre.z));
    flow = 0.0;
  } else if (motion == MOTION_EYE && size.w > 0.5) {
    // Open from halfway up the exhibit's scale, and blinking now and then.
    float open = min(1.0, param * 2.0);
    float beat = (fract(uTime / 7.0) - 0.5) * 60.0;
    open *= 1.0 - 0.96 * exp(-beat * beat);
    float bow = max(0.0, 1.0 - centre.x * centre.x / 144.0);
    float shut = -2.6 * bow;
    if (size.w < 1.5) {
      centre.y = mix(shut, centre.y, open);
    } else {
      float above = mix(shut, 6.4 * bow, open) - centre.y;
      float under = centre.y - mix(shut, -4.4 * bow, open);
      glow *= smoothstep(-0.1, 0.5, above) * smoothstep(-0.1, 0.5, under);
      scale *= step(0.0, min(above, under));
    }
  } else if (motion == MOTION_BRACES && size.w > -0.5) {
    float order = min(1.0, param * 2.0);
    if (size.w < 0.5) {
      glow *= mix(0.22, 1.0, order);
    } else {
      // One line of words, until each letter has its place.
      float along = (flow - 37.0) / 37.0;
      float late = clamp(order * 1.5 - (along * 0.5 + 0.5) * 0.5, 0.0, 1.0);
      late = late * late * (3.0 - 2.0 * late);
      vec3 said = vec3(along * 17.0, 1.7 * sin(along * 6.0 - uTime * 0.7), 4.0 + 2.0 * cos(along * 5.0 + uTime * 0.4));
      centre = mix(said, centre, late);
      flow = 0.0;
    }
  } else if (motion == MOTION_LETTER && size.w > 0.5) {
    // The letter rides up out of its envelope, and is read line by line.
    centre.y += (param - 1.0) * 7.0 + 0.35 * sin(uTime * 0.9);
    glow *= smoothstep(-3.6, -1.6, centre.y);
    if (size.w > 1.5) glow *= 0.6 + 0.8 * pow(0.5 + 0.5 * sin(centre.y * 0.5 + uTime * 1.3), 4.0);
  } else if (motion == MOTION_DRIFT) {
    float g = size.w;
    centre += vec3(sin(uTime * 0.21 + g * 1.7), 0.8 * sin(uTime * 0.27 + g * 2.3), sin(uTime * 0.17 + g)) * 0.9;
    glow *= 0.55 + 0.45 * sin(uTime * 0.45 + g * 4.1);
  }

  if (flow > 0.0) {
    float t = fract(aSeed.x * 7.3 + uTime * 0.11);
    centre += spin(q, vec3((t - 0.5) * flow, 0.0, 0.0));
    glow *= smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.88, t);
  }

  vec3 p = centre + spin(q, position * scale);
  n = spin(q, normal);

  if (motion == MOTION_TURN) {
    float a = 0.42 + sin(uTime * 0.16) * 0.34;
    p = turnY(p, a); n = turnY(n, a);
  } else if (motion == MOTION_ROLL) {
    float a = uTime * 0.32;
    float breath = 1.0 + 0.06 * sin(uTime * 0.9 - centre.x * 0.25);
    p.yz *= breath;
    p = turnX(p, a); n = turnX(n, a);
    // A pulse of light runs to wherever the exhibit is.
    glow *= 0.5 + 0.9 * exp(-pow((centre.x + 14.0 - param * 28.0) / 3.5, 2.0));
  } else if (motion == MOTION_DIAL) {
    if (size.w > 0.5) p = turnZ(p, param * 3.14159);
    p = turnY(p, -0.3 + sin(uTime * 0.2) * 0.12);
  } else if (motion == MOTION_FACE) {
    // It turns to whatever is being talked about.
    float a = (param - 0.5) * 1.5 + sin(uTime * 0.31) * 0.07;
    p = turnX(p, sin(uTime * 0.23) * 0.04); n = turnX(n, sin(uTime * 0.23) * 0.04);
    p = turnY(p, a); n = turnY(n, a);
  }
  return p;
}

void main() {
  float seed = aSeed.x;
  float stagger = 0.45;
  float t = clamp(uMorph * (1.0 + stagger) - seed * stagger, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);

  vec3 fromNormal, toNormal;
  float fromGlow, toGlow;
  vec3 from = pose(uFromMotion, aFromPlace, aFromSize, aFromSpin, aSeed.y, uFromParam, fromNormal, fromGlow);
  vec3 to = pose(uToMotion, aToPlace, aToSize, aToSpin, aSeed.z, uToParam, toNormal, toGlow);
  from = turnX(turnY(from, uTurn.x), uTurn.y);
  to = turnX(turnY(to, uTurn.x), uTurn.y);
  fromNormal = turnX(turnY(fromNormal, uTurn.x), uTurn.y);
  toNormal = turnX(turnY(toNormal, uTurn.x), uTurn.y);
  float size = mix(uFromOrigin.w, uToOrigin.w, t);
  vDepth = mix(from.z, to.z, t);
  // Mixed in the world: the shards really cross the distance between stations.
  vec3 p = mix(uFromOrigin.xyz + from * uFromOrigin.w, uToOrigin.xyz + to * uToOrigin.w, t);
  vNormalLocal = normalize(mix(fromNormal, toNormal, t) + 1e-4);
  vGlow = mix(fromGlow, toGlow, t);

  // Mid-flight, shards swirl instead of crossing in straight lines.
  float flight = sin(t * 3.14159);
  vec3 whirl = vec3(sin(seed * 91.0), cos(seed * 57.0), sin(seed * 33.0 + 1.0));
  float turn = seed * 6.2832 + t * 5.0;
  p += flight * (whirl * vec3(9.0, 5.0, 16.0) + vec3(cos(turn), sin(turn), 0.0) * 3.0);

  // Those that would sweep across the lens draw back into the dark instead.
  float near = -(viewMatrix * vec4(p, 1.0)).z;
  vGlow *= smoothstep(4.0, 13.0, near);

  // Structures breathe with the swell; each piece rides it a little late.
  float rides = smoothstep(0.0, -6.0, p.y) * size;
  float swell = uTime * 0.33 + p.x * 0.05 + p.z * 0.03;
  p += rides * vec3(0.10 * sin(swell * 0.71), 0.22 * sin(swell), 0.0);
  p += rides * 0.035 * sin(uTime * (0.3 + 0.5 * seed) + seed * vec3(50.0, 71.0, 37.0));

  // Unassembled shards hang in the air like loose pages.
  float slack = clamp(uLoose * 1.7 - fract(seed * 13.0) * 0.7, 0.0, 1.0);
  slack = slack * slack * (3.0 - 2.0 * slack);
  vec3 adrift = vec3(fract(seed * 71.0) - 0.5, fract(seed * 43.0) - 0.45, fract(seed * 29.0) - 0.5);
  p += size * slack * (adrift * vec3(24.0, 15.0, 22.0) + 0.7 * sin(uTime * 0.5 + seed * 40.0));
  vGlow *= 1.0 - 0.55 * slack;

  // Singling out a group quietens the rest.
  float group = t < 0.5 ? aFromSize.w : aToSize.w;
  if (uFocus > -0.5) vGlow *= abs(group - uFocus) < 0.5 ? 1.9 : 0.32;

  vWorld = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
