uniform vec3 uColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float falloff = pow(max(1.0 - d, 0.0), 1.8);
  gl_FragColor = vec4(uColor, falloff * vAlpha * 0.6);
}
