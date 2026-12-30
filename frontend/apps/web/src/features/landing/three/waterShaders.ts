/**
 * Custom GLSL shaders for the flowing turquoise stream, plunging animated waterfall,
 * and soft volumetric-looking cloud layer aura.
 */

export const STREAM_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle downstream ripple distortion
    float wave1 = sin(uv.x * 26.0 - uTime * 3.4 + uv.y * 5.0) * 0.012;
    float wave2 = cos(uv.x * 18.0 - uTime * 2.5 - uv.y * 9.0) * 0.008;
    float edgeMask = sin(uv.y * 3.14159265);
    pos.y += (wave1 + wave2) * edgeMask;
    vWave = (wave1 + wave2) * 35.0;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalDir = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const STREAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vWave;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    // Scroll downstream along vUv.x with layered counter-ripples
    vec2 flow1 = vec2(vUv.x * 8.5 - uTime * 1.35, vUv.y * 4.2);
    vec2 flow2 = vec2(vUv.x * 15.0 - uTime * 2.05, vUv.y * 7.2 + 1.4);
    vec2 flow3 = vec2(vUv.x * 22.0 - uTime * 1.65, vUv.y * 10.5 - 0.8);

    float n1 = noise(flow1);
    float n2 = noise(flow2);
    float n3 = noise(flow3);
    float caustic = pow(clamp((n1 * 0.5 + n2 * 0.35 + n3 * 0.15), 0.0, 1.0), 1.65);

    // Distance to bank edges (0 at center, 1 at shore)
    float edgeDist = abs(vUv.y - 0.5) * 2.0;

    // Rich sunlit turquoise-cerulean gradient
    vec3 deepColor = vec3(0.05, 0.49, 0.74);
    vec3 midColor = vec3(0.14, 0.76, 0.90);
    vec3 shallowColor = vec3(0.58, 0.92, 0.97);

    vec3 baseColor = mix(deepColor, midColor, smoothstep(0.0, 0.65, edgeDist));
    baseColor = mix(baseColor, shallowColor, smoothstep(0.65, 0.98, edgeDist));

    // Animated white foam streaks in current, lapping edges, and rushing waterfall lip
    float foamNoise = noise(vec2(vUv.x * 19.0 - uTime * 2.6, vUv.y * 8.5));
    float bankFoam = smoothstep(0.58, 0.94, edgeDist + foamNoise * 0.24);
    float centerStreaks = smoothstep(0.58, 0.86, caustic) * 0.64;
    float lipFoam = smoothstep(0.82, 1.0, vUv.x) * (0.55 + 0.45 * foamNoise);

    // Sunlit sparkling specular glints + Fresnel sky reflection
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormalDir)), 0.0), 2.5);
    vec3 skyReflect = vec3(0.88, 0.97, 1.0);
    float sparkle = pow(smoothstep(0.72, 0.96, n3 * n1 * 1.4), 2.2) * 0.75;

    vec3 finalColor = mix(baseColor, skyReflect, fresnel * 0.48);
    finalColor += vec3(0.14, 0.22, 0.24) * caustic;
    finalColor += vec3(0.96, 0.99, 1.0) * clamp(bankFoam * 0.68 + centerStreaks + lipFoam * 0.9 + sparkle, 0.0, 0.95);
    finalColor += vec3(0.15) * clamp(vWave, 0.0, 0.55);

    // Smooth shoreline transparency feathering
    float alpha = mix(0.9, 0.55, smoothstep(0.74, 1.0, edgeDist));
    alpha *= smoothstep(0.0, 0.04, vUv.x);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export const WATERFALL_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Increasing turbulent displacement as the water accelerates downward
    float fallProgress = 1.0 - uv.y;
    float flutter = sin(uv.y * 18.0 + uTime * 7.5 + uv.x * 12.0) * 0.032;
    float sway = cos(uv.y * 10.0 + uTime * 4.8 - uv.x * 8.0) * 0.018;
    pos.z += (flutter + sway) * (0.25 + fallProgress * 0.9);
    // Slight natural widening near the misty bottom
    pos.x *= 1.0 + fallProgress * 0.22;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalDir = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const WATERFALL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    // Fast downward UV streaks (vUv.y = 1 at top crest, 0 at bottom clouds)
    float fastStream = noise(vec2(vUv.x * 14.0, vUv.y * 3.8 + uTime * 2.75));
    float fineStream = noise(vec2(vUv.x * 28.0 + 2.3, vUv.y * 7.5 + uTime * 4.1));
    float streaks = fastStream * 0.62 + fineStream * 0.38;

    float edgeX = abs(vUv.x - 0.5) * 2.0;

    // Vivid sky-turquoise core blending into crisp bright white rushing foam
    vec3 aquaDeep = vec3(0.16, 0.63, 0.87);
    vec3 aquaBright = vec3(0.56, 0.88, 0.98);
    vec3 foamWhite = vec3(0.95, 0.99, 1.0);

    vec3 color = mix(aquaDeep, aquaBright, streaks);

    // Extra white froth at crest lip, sides, and bottom cloud plunge
    float crestFoam = smoothstep(0.76, 0.99, vUv.y);
    float bottomMist = smoothstep(0.32, 0.0, vUv.y);
    float streakFoam = smoothstep(0.56, 0.84, streaks);
    float edgeFoam = smoothstep(0.55, 0.96, edgeX);

    float foamAmount = clamp(streakFoam * 0.72 + crestFoam * 0.68 + bottomMist * 0.85 + edgeFoam * 0.35, 0.0, 1.0);
    color = mix(color, foamWhite, foamAmount);

    // Soft feathered horizontal & bottom alpha so it melts naturally into the clouds
    float alphaX = 1.0 - smoothstep(0.74, 1.0, edgeX);
    float alphaBottom = smoothstep(0.0, 0.24, vUv.y);
    float alpha = (0.78 + foamAmount * 0.2) * alphaX * alphaBottom;

    gl_FragColor = vec4(color, alpha);
  }
`;
