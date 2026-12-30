import * as THREE from 'three';

/**
 * Shared deterministic terrain math for the EcoQuest Floating Eco-Island.
 * Every object (vegetation, rocks, characters, stream, waterfall, turbines,
 * solar panels, signpost) queries these helpers so nothing floats or clips.
 */

export const ISLAND_RADIUS = 3.25;

// Stream centerline points from upper-back mountain spring down to the front waterfall lip.
export const STREAM_CONTROL_POINTS: THREE.Vector3[] = [
  new THREE.Vector3(0.45, 0, -2.15),
  new THREE.Vector3(0.95, 0, -1.25),
  new THREE.Vector3(0.68, 0, -0.35),
  new THREE.Vector3(1.12, 0, 0.55),
  new THREE.Vector3(0.55, 0, 1.55),
  new THREE.Vector3(0.05, 0, 2.55),
  new THREE.Vector3(-0.08, 0, 3.12), // Exact lip connecting to the waterfall
];

export const STREAM_CURVE = new THREE.CatmullRomCurve3(STREAM_CONTROL_POINTS, false, 'catmullrom', 0.48);

// Pre-sampled curve points for fast distance queries during geometry generation
const STREAM_SAMPLES = STREAM_CURVE.getSpacedPoints(120);

/** Deterministic 2D value noise for organic rolling hills & rock strata */
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function noise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2D(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * (noise2D(x * frequency, y * frequency) * 2 - 1);
    frequency *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

/** Distance from (x, z) to the stream centerline, plus closest parameter t in [0, 1]. */
export function getStreamDistance(x: number, z: number): { dist: number; t: number } {
  let minDistSq = Infinity;
  let bestIdx = 0;
  for (let i = 0; i < STREAM_SAMPLES.length; i++) {
    const p = STREAM_SAMPLES[i];
    const dx = x - p.x;
    const dz = z - p.z;
    const dSq = dx * dx + dz * dz;
    if (dSq < minDistSq) {
      minDistSq = dSq;
      bestIdx = i;
    }
  }
  return {
    dist: Math.sqrt(minDistSq),
    t: bestIdx / (STREAM_SAMPLES.length - 1),
  };
}

/** Width of the stream at parameter t in [0, 1] */
export function getStreamWidth(t: number): number {
  return 0.31 + 0.17 * Math.pow(t, 0.82) + 0.055 * Math.sin(t * Math.PI * 3.0);
}

/** Smooth Gaussian bump helper */
function bump(x: number, z: number, cx: number, cz: number, rx: number, rz: number, h: number): number {
  const dx = (x - cx) / rx;
  const dz = (z - cz) / rz;
  return h * Math.exp(-(dx * dx + dz * dz));
}

/** Base terrain elevation before stream carving (used for both terrain & water level alignment). */
export function getBaseSurfaceHeight(x: number, z: number): number {
  const rNorm = Math.min(1.2, Math.hypot(x, z) / ISLAND_RADIUS);

  // Broad gently crowned island plateau sloping slightly from back-right toward front-left
  let h = 0.28 + 0.16 * (1 - rNorm * rNorm);
  h += 0.12 * (-z / ISLAND_RADIUS) + 0.06 * (x / ISLAND_RADIUS);

  // Hero hill on back-right for Eco-City, wind turbines & solar panels
  h += bump(x, z, 0.95, -1.65, 1.55, 1.2, 0.82);
  // Secondary soft hill behind the plantation area
  h += bump(x, z, -1.65, -1.05, 1.35, 1.2, 0.48);
  // Small sunny ridge on right bank near solar array
  h += bump(x, z, 1.85, -0.3, 1.1, 0.95, 0.28);
  // Gentle mound behind cleanup crew
  h += bump(x, z, 2.05, 1.05, 1.0, 0.9, 0.16);

  // Natural rolling micro-relief
  h += fbm2D(x * 0.65 + 3.1, z * 0.65 - 1.7, 3) * 0.14;

  // Flatten slightly around plantation clearing (center-left foreground)
  const plantDist = Math.hypot(x - -0.95, z - 1.05);
  if (plantDist < 1.1) {
    const k = THREE.MathUtils.smoothstep(plantDist, 0.42, 1.1);
    const target = 0.34;
    h = THREE.MathUtils.lerp(target, h, k);
  }

  // Slight organic rim rounding near the cliff edge
  const edgeDrop = THREE.MathUtils.smoothstep(rNorm, 0.82, 1.03);
  h -= edgeDrop * 0.24;

  return h;
}

/** Final sculpted terrain height including the carved stream channel bed. */
export function getTerrainHeight(x: number, z: number): number {
  let h = getBaseSurfaceHeight(x, z);
  const { dist, t } = getStreamDistance(x, z);
  const width = getStreamWidth(t);

  // Carve smooth valley banks & submerged riverbed
  const bankWidth = width * 2.15;
  if (dist < bankWidth) {
    const channelFactor = 1 - THREE.MathUtils.smoothstep(dist, width * 0.55, bankWidth);
    const bedDepth = 0.26 + 0.08 * t;
    h -= channelFactor * bedDepth;
  }

  // Flatten small waterfall lip notch at the very front
  const lipDist = Math.hypot(x - -0.08, z - 3.05);
  if (lipDist < 0.58) {
    h -= (1 - lipDist / 0.58) * 0.16;
  }

  return h;
}

/** Water surface height along the stream at (x, z) — sits just below the bank edges. */
export function getWaterHeightAt(t: number): number {
  const p = STREAM_CURVE.getPoint(THREE.MathUtils.clamp(t, 0, 1));
  return getBaseSurfaceHeight(p.x, p.z) - 0.12 - 0.04 * t;
}

/** Exact organic edge radius at angle theta so top terrain & rocky underside stitch seamlessly. */
export function getEdgeRadius(theta: number): number {
  return (
    ISLAND_RADIUS +
    0.16 * Math.sin(theta * 3.0 + 0.6) +
    0.1 * Math.cos(theta * 5.0 - 1.1) +
    0.05 * Math.sin(theta * 9.0 + 2.0)
  );
}

/** World position of the exact waterfall crest lip (connected to the stream). */
export const WATERFALL_LIP = (() => {
  const p = STREAM_CURVE.getPoint(1);
  return new THREE.Vector3(p.x, getWaterHeightAt(1) - 0.01, p.z);
})();

/** Helper to place any object firmly on the terrain surface */
export function placeOnTerrain(x: number, z: number, yOffset = 0): [number, number, number] {
  return [x, getTerrainHeight(x, z) + yOffset, z];
}

// Key hero landmarks so vegetation & props avoid obstructing characters or energy structures
export const PLANTATION_CENTER = new THREE.Vector2(-0.98, 1.12);
export const CLEANUP_CENTER = new THREE.Vector2(1.42, 0.72);
export const ECO_CITY_CENTER = new THREE.Vector2(0.85, -1.78);
export const SOLAR_CENTER = new THREE.Vector2(1.68, -0.58);
