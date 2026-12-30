import * as THREE from 'three';
import type { PBRTextureSet } from '../../landing/three/proceduralTextures';

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generate a seamless Sobel tangent-space normal map from a height canvas. */
function heightToNormalCanvas(heightCanvas: HTMLCanvasElement, strength = 2.2): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const [out, outCtx] = createCanvas(w);
  const dst = outCtx.createImageData(w, h);

  const sample = (x: number, y: number) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx =
        (sample(x + 1, y - 1) + 2 * sample(x + 1, y) + sample(x + 1, y + 1) -
          (sample(x - 1, y - 1) + 2 * sample(x - 1, y) + sample(x - 1, y + 1))) *
        strength *
        0.25;
      const dy =
        (sample(x - 1, y + 1) + 2 * sample(x, y + 1) + sample(x + 1, y + 1) -
          (sample(x - 1, y - 1) + 2 * sample(x, y - 1) + sample(x + 1, y - 1))) *
        strength *
        0.25;
      const len = Math.hypot(-dx, -dy, 1);
      const idx = (y * w + x) * 4;
      dst.data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      dst.data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      dst.data[idx + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      dst.data[idx + 3] = 255;
    }
  }
  outCtx.putImageData(dst, 0, 0);
  return out;
}

function makeTex(
  canvas: HTMLCanvasElement,
  rx: number,
  ry: number,
  srgb = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface ExtendedPBRSet extends PBRTextureSet {
  aoMap: THREE.CanvasTexture;
}

function packExtendedPBR(
  albedoC: HTMLCanvasElement,
  heightC: HTMLCanvasElement,
  roughC: HTMLCanvasElement,
  aoC: HTMLCanvasElement,
  rx: number,
  ry: number,
  normalStrength: number
): ExtendedPBRSet {
  const normalC = heightToNormalCanvas(heightC, normalStrength);
  const map = makeTex(albedoC, rx, ry, true);
  const normalMap = makeTex(normalC, rx, ry, false);
  const bumpMap = makeTex(heightC, rx, ry, false);
  const roughnessMap = makeTex(roughC, rx, ry, false);
  const aoMap = makeTex(aoC, rx, ry, false);
  return {
    map,
    normalMap,
    bumpMap,
    roughnessMap,
    aoMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      aoMap.dispose();
    },
  };
}

/**
 * 512px weathered cedar/timber plank PBR set (albedo + normal + bump + roughness + AO).
 * Great for Eco-Cabin siding, wooden footbridge planks, pergola beams, and pavilion decking.
 */
export function createWoodPlankPBRTextures(rx = 1, ry = 1): ExtendedPBRSet {
  const size = 512;
  const rand = mulberry32(312);
  const [albedoC, aCtx] = createCanvas(size);
  const [heightC, hCtx] = createCanvas(size);
  const [roughC, rCtx] = createCanvas(size);
  const [aoC, aoCtx] = createCanvas(size);

  aCtx.fillStyle = '#9c6e44';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#9c9c9c';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#c9c9c9';
  rCtx.fillRect(0, 0, size, size);
  aoCtx.fillStyle = '#f2f2f2';
  aoCtx.fillRect(0, 0, size, size);

  const plankCount = 8;
  const pw = size / plankCount;

  for (let p = 0; p < plankCount; p++) {
    const x0 = p * pw;
    const toneShift = (rand() - 0.5) * 28;
    const r = Math.min(255, Math.max(40, Math.round(162 + toneShift)));
    const g = Math.min(255, Math.max(30, Math.round(114 + toneShift * 0.72)));
    const b = Math.min(255, Math.max(20, Math.round(70 + toneShift * 0.45)));
    aCtx.fillStyle = `rgb(${r},${g},${b})`;
    aCtx.fillRect(x0 + 2, 0, pw - 4, size);

    const rv = Math.round(170 + rand() * 55);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x0 + 2, 0, pw - 4, size);

    // Subtle lengthwise wood grain fibers
    for (let i = 0; i < 42; i++) {
      const gx = x0 + 4 + rand() * (pw - 8);
      const dark = rand() > 0.45;
      aCtx.strokeStyle = dark ? 'rgba(64, 38, 18, 0.24)' : 'rgba(218, 178, 126, 0.16)';
      aCtx.lineWidth = 1 + rand() * 1.4;
      hCtx.strokeStyle = dark ? 'rgba(85,85,85,0.38)' : 'rgba(195,195,195,0.32)';
      hCtx.lineWidth = 1.2;
      aCtx.beginPath();
      hCtx.beginPath();
      aCtx.moveTo(gx, 0);
      hCtx.moveTo(gx, 0);
      const wobble = (rand() - 0.5) * 7;
      aCtx.bezierCurveTo(gx + wobble, size * 0.33, gx - wobble, size * 0.66, gx, size);
      hCtx.bezierCurveTo(gx + wobble, size * 0.33, gx - wobble, size * 0.66, gx, size);
      aCtx.stroke();
      hCtx.stroke();
    }

    // Occasional wood knot
    if (rand() > 0.45) {
      const kx = x0 + 14 + rand() * (pw - 28);
      const ky = 40 + rand() * (size - 80);
      const kr = 4 + rand() * 6;
      const kg = aCtx.createRadialGradient(kx, ky, 1, kx, ky, kr);
      kg.addColorStop(0, 'rgba(54, 32, 16, 0.72)');
      kg.addColorStop(1, 'rgba(120, 78, 44, 0)');
      aCtx.fillStyle = kg;
      aCtx.beginPath();
      aCtx.ellipse(kx, ky, kr * 0.65, kr * 1.5, 0, 0, Math.PI * 2);
      aCtx.fill();
    }

    // Deep plank seam groove & contact AO
    aCtx.fillStyle = 'rgba(34, 20, 10, 0.78)';
    aCtx.fillRect(x0, 0, 3, size);
    hCtx.fillStyle = '#181818';
    hCtx.fillRect(x0, 0, 4, size);
    aoCtx.fillStyle = '#484848';
    aoCtx.fillRect(x0, 0, 5, size);
  }

  return packExtendedPBR(albedoC, heightC, roughC, aoC, rx, ry, 2.5);
}

/**
 * 512px warm lime-plaster stucco PBR set for the Eco-Cabin exterior walls.
 */
export function createStuccoPBRTextures(rx = 2, ry = 1): ExtendedPBRSet {
  const size = 512;
  const rand = mulberry32(808);
  const [albedoC, aCtx] = createCanvas(size);
  const [heightC, hCtx] = createCanvas(size);
  const [roughC, rCtx] = createCanvas(size);
  const [aoC, aoCtx] = createCanvas(size);

  aCtx.fillStyle = '#f2ebdc';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#828282';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dedede';
  rCtx.fillRect(0, 0, size, size);
  aoCtx.fillStyle = '#f6f6f6';
  aoCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 14 + rand() * 44;
    const g = aCtx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(255,252,244,0.22)' : 'rgba(216,204,182,0.2)');
    g.addColorStop(1, 'rgba(242,235,220,0)');
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();

    const hv = Math.round(108 + rand() * 48);
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.22)`;
    hCtx.beginPath();
    hCtx.arc(x, y, rad * 0.65, 0, Math.PI * 2);
    hCtx.fill();
  }

  for (let i = 0; i < 4200; i++) {
    const v = rand();
    aCtx.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(182,168,148,0.16)';
    aCtx.fillRect(rand() * size, rand() * size, 2, 2);
  }

  // Subtle base-wall weathering gradient in AO
  const grad = aoCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, 'rgba(170,170,170,0.25)');
  grad.addColorStop(0.18, 'rgba(255,255,255,0)');
  grad.addColorStop(0.82, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(120,120,120,0.38)');
  aoCtx.fillStyle = grad;
  aoCtx.fillRect(0, 0, size, size);

  return packExtendedPBR(albedoC, heightC, roughC, aoC, rx, ry, 1.4);
}

/**
 * 512px stratified geological diorama cross-section PBR set:
 * Humus topsoil -> Rich warm ochre clay subsoil -> Fractured limestone/granite bedrock -> Embedded pebbles/roots.
 */
export function createStrataCrossSectionPBRTextures(): ExtendedPBRSet {
  const size = 512;
  const rand = mulberry32(991);
  const [albedoC, aCtx] = createCanvas(size);
  const [heightC, hCtx] = createCanvas(size);
  const [roughC, rCtx] = createCanvas(size);
  const [aoC, aoCtx] = createCanvas(size);

  // Horizontal geological layers
  const grad = aCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#3e5c30'); // mossy overhanging turf lip
  grad.addColorStop(0.09, '#4c3826'); // dark humus topsoil
  grad.addColorStop(0.24, '#6b4c32'); // warm loam soil
  grad.addColorStop(0.42, '#8d6d4c'); // sandy clay subsoil
  grad.addColorStop(0.58, '#7a6c5e'); // weathered shale transition
  grad.addColorStop(0.76, '#625c56'); // dense granite bedrock
  grad.addColorStop(1.0, '#3e3b37'); // deep shaded lower stone
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dedede';
  rCtx.fillRect(0, 0, size, size);
  aoCtx.fillStyle = '#efefef';
  aoCtx.fillRect(0, 0, size, size);

  // Wavy sedimentary strata ribbons
  for (let band = 0; band < 14; band++) {
    const baseY = 36 + band * 34;
    const isStone = baseY > 240;
    aCtx.strokeStyle = isStone
      ? band % 2 === 0
        ? 'rgba(138, 130, 120, 0.34)'
        : 'rgba(48, 44, 40, 0.36)'
      : band % 2 === 0
        ? 'rgba(154, 114, 72, 0.3)'
        : 'rgba(56, 38, 22, 0.32)';
    aCtx.lineWidth = 4 + rand() * 8;
    hCtx.strokeStyle = band % 2 === 0 ? 'rgba(182,182,182,0.4)' : 'rgba(58,58,58,0.4)';
    hCtx.lineWidth = 6 + rand() * 8;
    aCtx.beginPath();
    hCtx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const y = baseY + Math.sin((x / size) * Math.PI * 4 + band * 1.1) * 7 + (rand() - 0.5) * 3;
      if (x === 0) {
        aCtx.moveTo(x, y);
        hCtx.moveTo(x, y);
      } else {
        aCtx.lineTo(x, y);
        hCtx.lineTo(x, y);
      }
    }
    aCtx.stroke();
    hCtx.stroke();
  }

  // Vertical bedrock fracture cracks
  for (let i = 0; i < 64; i++) {
    let x = rand() * size;
    let y = 180 + rand() * 280;
    aCtx.strokeStyle = 'rgba(28, 24, 22, 0.42)';
    hCtx.strokeStyle = 'rgba(24, 24, 24, 0.72)';
    aoCtx.strokeStyle = 'rgba(72, 72, 72, 0.65)';
    aCtx.lineWidth = 1.1 + rand() * 1.6;
    hCtx.lineWidth = 1.8 + rand() * 1.8;
    aoCtx.lineWidth = 2.6;
    aCtx.beginPath();
    hCtx.beginPath();
    aoCtx.beginPath();
    aCtx.moveTo(x, y);
    hCtx.moveTo(x, y);
    aoCtx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (rand() - 0.5) * 26;
      y += 18 + rand() * 26;
      aCtx.lineTo(x, y);
      hCtx.lineTo(x, y);
      aoCtx.lineTo(x, y);
    }
    aCtx.stroke();
    hCtx.stroke();
    aoCtx.stroke();
  }

  // Embedded rounded pebbles & fine roots near topsoil
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = 32 + rand() * (size - 40);
    const rx = 2.5 + rand() * 7;
    const ry = 1.8 + rand() * 4.5;
    aCtx.fillStyle = y < 220 ? 'rgba(138, 122, 104, 0.5)' : 'rgba(164, 156, 144, 0.35)';
    hCtx.fillStyle = 'rgba(210, 210, 210, 0.55)';
    aCtx.beginPath();
    hCtx.beginPath();
    aCtx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.6, 0, Math.PI * 2);
    hCtx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.6, 0, Math.PI * 2);
    aCtx.fill();
    hCtx.fill();
  }

  // Subtle hanging rootlets in top soil band
  for (let i = 0; i < 42; i++) {
    let x = rand() * size;
    let y = 18 + rand() * 22;
    aCtx.strokeStyle = 'rgba(162, 134, 96, 0.55)';
    aCtx.lineWidth = 1.2 + rand() * 1.1;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (rand() - 0.5) * 12;
      y += 12 + rand() * 16;
      aCtx.lineTo(x, y);
    }
    aCtx.stroke();
  }

  // Vertical AO darkening near bottom
  const bottomAO = aoCtx.createLinearGradient(0, 0, 0, size);
  bottomAO.addColorStop(0.0, 'rgba(60,60,60,0.45)');
  bottomAO.addColorStop(0.12, 'rgba(255,255,255,0)');
  bottomAO.addColorStop(0.68, 'rgba(255,255,255,0)');
  bottomAO.addColorStop(1.0, 'rgba(42,42,42,0.72)');
  aoCtx.fillStyle = bottomAO;
  aoCtx.fillRect(0, 0, size, size);

  return packExtendedPBR(albedoC, heightC, roughC, aoC, 5, 1, 2.8);
}

/**
 * Seamless periodic tangent-space water ripple normal map (256px) for dual-scroll GLSL river reflections.
 */
export function createWaterNormalTexture(): THREE.CanvasTexture {
  const size = 256;
  const [heightC, hCtx] = createCanvas(size);
  const img = hCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      // Seamless periodic multi-octave capillary waves
      const h =
        Math.sin(u * 2 + v * 1) * 0.28 +
        Math.cos(u * 3 - v * 2) * 0.22 +
        Math.sin(u * 5 + v * 4) * 0.14 +
        Math.cos(u * 7 - v * 6) * 0.09 +
        Math.sin(u * 11 + v * 9) * 0.05 +
        Math.cos(u * 2 - v * 5) * 0.12;
      const val = Math.max(0, Math.min(255, Math.round((h * 0.5 + 0.5) * 255)));
      const idx = (y * size + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  hCtx.putImageData(img, 0, 0);

  const normalC = heightToNormalCanvas(heightC, 2.8);
  return makeTex(normalC, 1, 1, false);
}

/**
 * Displaced organic foliage icosahedron BufferGeometry with warm-olive -> deep-emerald vertex color gradient.
 * Replaces smooth primitive spheres so every tree canopy reads as rich sculpted leaves from all 360 angles.
 */
export function createOrganicCanopyGeometry(
  detail = 2,
  seed = 1,
  topHex = '#7fa646',
  midHex = '#3e7b38',
  bottomHex = '#1d4d27'
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const topCol = new THREE.Color(topHex);
  const midCol = new THREE.Color(midHex);
  const botCol = new THREE.Color(bottomHex);
  const work = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    // Organic lobed leaf-cluster displacement
    const n1 = Math.sin(x * 3.1 + seed) * Math.cos(y * 2.9 - seed * 0.6) * Math.sin(z * 3.3 + seed * 0.4);
    const n2 = Math.cos((x + z) * 5.2 + seed * 1.3) * 0.5 + Math.sin(y * 5.6 - x * 3.4) * 0.5;
    const disp = 1.0 + n1 * 0.22 + n2 * 0.085;
    // Slightly flatten bottom & puff outward organically
    const yScale = y < 0 ? 0.86 : 1.04;
    pos.setXYZ(i, x * disp, y * disp * yScale, z * disp);

    // Vertical + crevice shading color ramp (warm olive crown tips -> deep emerald underside)
    const hT = THREE.MathUtils.clamp((y + 0.88) / 1.78, 0, 1);
    if (hT > 0.5) {
      work.copy(midCol).lerp(topCol, (hT - 0.5) * 2);
    } else {
      work.copy(botCol).lerp(midCol, hT * 2);
    }
    // Slight darker pocket AO in concave dips
    const ao = THREE.MathUtils.clamp(0.82 + n1 * 0.22, 0.72, 1.08);
    work.multiplyScalar(ao);
    colors[i * 3] = work.r;
    colors[i * 3 + 1] = work.g;
    colors[i * 3 + 2] = work.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Smoothly curved tapered grass blade geometry (anchored at y=0 for wind-sway vertex shader). */
export function createGrassBladeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array([
    // base left, base right, mid left
    -0.036, 0.0, 0.0,
    0.036, 0.0, 0.0,
    -0.024, 0.22, 0.028,
    // base right, mid right, mid left
    0.036, 0.0, 0.0,
    0.024, 0.22, 0.028,
    -0.024, 0.22, 0.028,
    // mid left, mid right, tip
    -0.024, 0.22, 0.028,
    0.024, 0.22, 0.028,
    0.0, 0.48, 0.085,
  ]);
  const uvs = new Float32Array([
    0, 0, 1, 0, 0, 0.48,
    1, 0, 1, 0.48, 0, 0.48,
    0, 0.48, 1, 0.48, 0.5, 1.0,
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}
