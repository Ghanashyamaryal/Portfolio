const NOISE = /* glsl */ `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}
`;

// Soft, drifting cloud sky. Palette comes in through uniforms so the
// day / dusk / night switch can ease between them.
export const SKY_FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec3 uCloud;
uniform vec3 uShade;
uniform vec3 uHaze;
uniform float uStars;
uniform float uDensity;
uniform vec2 uOffset;
${NOISE}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime * 0.012;

  vec2 cp = vec2(p.x, p.y * (1.0 + (1.0 - uv.y) * 1.3)) * 1.6 + uOffset;
  vec2 q = vec2(fbm(cp + vec2(0.0, t)), fbm(cp + vec2(5.2, 1.3) - t * 0.7));
  float n = fbm(cp + 1.6 * q + vec2(t * 2.0, 0.0));
  float cover = smoothstep(0.3 + (1.0 - uDensity) * 0.16, 0.74, n);
  float n2 = fbm(cp + 1.6 * q + vec2(t * 2.0, 0.0) + vec2(-0.045, -0.07));
  float lit = clamp(0.55 + (n - n2) * 7.0, 0.0, 1.0);

  vec3 sky = mix(uBottom, uTop, smoothstep(0.02, 1.0, uv.y));
  vec3 cloud = mix(uShade, uCloud, lit);
  vec3 col = mix(sky, cloud, cover * smoothstep(0.08, 0.5, uv.y));
  col = mix(col, uHaze, smoothstep(0.38, 0.0, uv.y) * 0.85);

  vec2 cell = floor(gl_FragCoord.xy / 4.0);
  vec2 f = fract(gl_FragCoord.xy / 4.0) - 0.5;
  float h = hash(cell);
  float star = step(0.978, h) * smoothstep(0.42, 0.0, length(f)) * smoothstep(0.2, 0.75, uv.y) * (1.0 - cover);
  col += star * uStars * (0.55 + 0.45 * sin(uTime * 1.5 + h * 40.0));

  vec2 d = uv - 0.5;
  col *= 1.0 - dot(d, d) * 0.12;
  gl_FragColor = vec4(col, 1.0);
}
`;

// Northern lights over a starry navy sky.
export const AURORA_FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
${NOISE}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  float t = uTime * 0.04;
  vec3 col = mix(vec3(0.012, 0.03, 0.1), vec3(0.02, 0.07, 0.17), uv.y);

  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float x = uv.x * aspect * 0.9 + fi * 2.3;
    float wav = fbm(vec2(x * 0.9 + t * (1.0 + fi * 0.4), fi * 3.1 + t * 0.6));
    float y0 = 0.5 + fi * 0.09 + (wav - 0.5) * 0.55;
    float d = uv.y - y0;
    float glow = exp(-max(d, 0.0) * (4.5 + fi * 2.0)) * smoothstep(-0.06, 0.0, d);
    float edge = exp(-abs(d) * 26.0);
    float rays = fbm(vec2(x * 7.0, uv.y * 0.4 - t * 2.0));
    float k = (glow * (0.3 + 0.9 * rays) + edge * 0.55) * (0.6 - fi * 0.13);
    vec3 c = mix(vec3(0.1, 0.95, 0.6), vec3(0.12, 0.5, 0.95), clamp(d * 3.0 + 0.2 * fi, 0.0, 1.0));
    col += c * k;
  }

  vec2 cell = floor(gl_FragCoord.xy / 4.0);
  vec2 f = fract(gl_FragCoord.xy / 4.0) - 0.5;
  float h = hash(cell);
  float star = step(0.975, h) * smoothstep(0.42, 0.0, length(f + (vec2(hash(cell + 7.1), hash(cell + 3.7)) - 0.5) * 0.4));
  col += star * (0.45 + 0.55 * sin(uTime * 2.0 + h * 50.0)) * 0.9;
  col *= mix(0.55, 1.0, smoothstep(0.0, 0.45, uv.y));
  gl_FragColor = vec4(col, 1.0);
}
`;

const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export const SKY_PALETTES = {
  day: {
    uTop: hex("#7593cc"),
    uBottom: hex("#e3e1ee"),
    uCloud: hex("#ffffff"),
    uShade: hex("#b3b1cf"),
    uHaze: hex("#efedf3"),
    uStars: 0,
    uDensity: 0.62,
  },
  dusk: {
    uTop: hex("#4a5a8e"),
    uBottom: hex("#f1c7ad"),
    uCloud: hex("#f8b49d"),
    uShade: hex("#7a6386"),
    uHaze: hex("#eed1bf"),
    uStars: 0,
    uDensity: 0.7,
  },
  night: {
    uTop: hex("#040a1c"),
    uBottom: hex("#1b2443"),
    uCloud: hex("#3a4362"),
    uShade: hex("#121830"),
    uHaze: hex("#131a33"),
    uStars: 1,
    uDensity: 0.5,
  },
};

// CSS stand-ins, shown under the canvas (and when WebGL is unavailable).
export const SKY_CSS = {
  day: "linear-gradient(180deg, #6a8bc8 0%, #b9c3e0 45%, #efedf3 80%)",
  dusk: "linear-gradient(180deg, #4a5a8e 0%, #c9a3b4 45%, #eed1bf 80%)",
  night: "linear-gradient(180deg, #040a1c 0%, #121a33 60%, #1b2443 100%)",
};
