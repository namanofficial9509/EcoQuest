import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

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

/** Generate a smooth Sobel tangent-space normal map from a height canvas. */
function heightToNormalCanvas(heightCanvas: HTMLCanvasElement, strength = 2.1): HTMLCanvasElement {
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

function makeTex(canvas: HTMLCanvasElement, rx: number, ry: number, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function packPBR(
  albedoC: HTMLCanvasElement,
  heightC: HTMLCanvasElement,
  roughC: HTMLCanvasElement,
  rx: number,
  ry: number,
  normalStrength: number
): PBRTextureSet {
  const normalC = heightToNormalCanvas(heightC, normalStrength);
  const map = makeTex(albedoC, rx, ry, true);
  const normalMap = makeTex(normalC, rx, ry, false);
  const bumpMap = makeTex(heightC, rx, ry, false);
  const roughnessMap = makeTex(roughC, rx, ry, false);
  return {
    map,
    normalMap,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/** 512px photorealistic meadow grass & clover PBR set with normal, bump & roughness maps. */
export function createGrassPBRTextures(): PBRTextureSet {
  const size = 512;
  const rand = mulberry32(108);
  const [albedoC, aCtx] = createCanvas(size);
  const [heightC, hCtx] = createCanvas(size);
  const [roughC, rCtx] = createCanvas(size);

  aCtx.fillStyle = '#bfdb95';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#7d7d7d';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dbdbdb';
  rCtx.fillRect(0, 0, size, size);

  // Dappled natural meadow mottling
  for (let i = 0; i < 280; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 16 + rand() * 56;
    const grad = aCtx.createRadialGradient(x, y, 2, x, y, rad);
    grad.addColorStop(0, rand() > 0.45 ? 'rgba(196, 228, 128, 0.28)' : 'rgba(84, 146, 68, 0.24)');
    grad.addColorStop(1, 'rgba(140, 190, 98, 0)');
    aCtx.fillStyle = grad;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();

    const rv = Math.round(176 + rand() * 68);
    const rg = rCtx.createRadialGradient(x, y, 2, x, y, rad);
    rg.addColorStop(0, `rgba(${rv},${rv},${rv},0.28)`);
    rg.addColorStop(1, 'rgba(220,220,220,0)');
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Dense tactile grass blades & highlights
  for (let i = 0; i < 8200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 4 + rand() * 10;
    const angle = (rand() - 0.5) * 1.1;
    const s = rand();
    aCtx.strokeStyle =
      s > 0.7
        ? 'rgba(224, 246, 158, 0.48)'
        : s > 0.32
        ? 'rgba(120, 184, 86, 0.42)'
        : 'rgba(62, 112, 48, 0.36)';
    aCtx.lineWidth = 1.0 + rand() * 0.85;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x + Math.sin(angle) * len, y - Math.cos(angle) * len);
    aCtx.stroke();

    const hv = Math.round(108 + s * 136);
    hCtx.strokeStyle = `rgba(${hv},${hv},${hv},0.42)`;
    hCtx.lineWidth = 1.3;
    hCtx.beginPath();
    hCtx.moveTo(x, y);
    hCtx.lineTo(x + Math.sin(angle) * len, y - Math.cos(angle) * len);
    hCtx.stroke();
  }

  // Soil micro-specks for grounded depth
  for (let i = 0; i < 750; i++) {
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(92, 108, 56, 0.2)' : 'rgba(128, 100, 62, 0.16)';
    aCtx.fillRect(rand() * size, rand() * size, 2.2, 2.2);
  }

  return packPBR(albedoC, heightC, roughC, 4.5, 4.5, 2.1);
}

/** 512px realistic soil cross-section & fractured bedrock PBR set. */
export function createRockPBRTextures(): PBRTextureSet {
  const size = 512;
  const rand = mulberry32(401);
  const [albedoC, aCtx] = createCanvas(size);
  const [heightC, hCtx] = createCanvas(size);
  const [roughC, rCtx] = createCanvas(size);

  aCtx.fillStyle = '#9c8c78';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d6d6d6';
  rCtx.fillRect(0, 0, size, size);

  // Broad organic mineral & soil pockets
  for (let i = 0; i < 360; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 18 + rand() * 68;
    const ry = 10 + rand() * 32;
    const t = rand();
    aCtx.fillStyle =
      t > 0.74
        ? 'rgba(182, 168, 148, 0.28)'
        : t > 0.45
        ? 'rgba(124, 110, 96, 0.26)'
        : t > 0.18
        ? 'rgba(88, 82, 76, 0.24)'
        : 'rgba(88, 126, 74, 0.25)'; // natural cliffside lichen/moss
    aCtx.beginPath();
    aCtx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.45, 0, Math.PI * 2);
    aCtx.fill();

    const hv = Math.round(70 + t * 140);
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.3)`;
    hCtx.beginPath();
    hCtx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.45, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Subtle fractured stone cracks & crevices (natural AO look)
  for (let i = 0; i < 110; i++) {
    let x = rand() * size;
    let y = rand() * size;
    aCtx.strokeStyle = 'rgba(42, 36, 30, 0.28)';
    hCtx.strokeStyle = 'rgba(26, 26, 26, 0.6)';
    aCtx.lineWidth = 1.0 + rand() * 1.4;
    hCtx.lineWidth = 1.6 + rand() * 1.6;
    aCtx.beginPath();
    hCtx.beginPath();
    aCtx.moveTo(x, y);
    hCtx.moveTo(x, y);
    const steps = 3 + Math.floor(rand() * 4);
    for (let s = 0; s < steps; s++) {
      x += (rand() - 0.5) * 42;
      y += (rand() - 0.35) * 28;
      aCtx.lineTo(x, y);
      hCtx.lineTo(x, y);
    }
    aCtx.stroke();
    hCtx.stroke();
  }

  // Fine stone grit, quartz glints & rough pebbles
  for (let i = 0; i < 5500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 3.2;
    const v = rand();
    aCtx.fillStyle =
      v > 0.72
        ? 'rgba(222, 212, 198, 0.22)'
        : v > 0.25
        ? 'rgba(72, 64, 56, 0.2)'
        : 'rgba(78, 120, 66, 0.22)';
    aCtx.fillRect(x, y, r, r);

    const rv = Math.round(170 + v * 78);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.3)`;
    rCtx.fillRect(x, y, r * 1.8, r * 1.8);
  }

  return packPBR(albedoC, heightC, roughC, 3.5, 2.2, 2.6);
}

/** 256px realistic furrowed tree bark PBR texture set. */
export function createBarkPBRTextures(): PBRTextureSet {
  const size = 256;
  const rand = mulberry32(707);
  const [albedoC, aCtx] = createCanvas(size);
  const [heightC, hCtx] = createCanvas(size);
  const [roughC, rCtx] = createCanvas(size);

  aCtx.fillStyle = '#6c4d34';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e5e5e5';
  rCtx.fillRect(0, 0, size, size);

  // Vertical bark furrows
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 30 + rand() * 90;
    const dark = rand() > 0.45;
    aCtx.strokeStyle = dark ? 'rgba(46, 30, 18, 0.55)' : 'rgba(138, 102, 70, 0.45)';
    aCtx.lineWidth = 1.5 + rand() * 2.5;
    hCtx.strokeStyle = dark ? 'rgba(35, 35, 35, 0.65)' : 'rgba(200, 200, 200, 0.55)';
    hCtx.lineWidth = 2.0 + rand() * 2.5;
    aCtx.beginPath();
    hCtx.beginPath();
    aCtx.moveTo(x, y);
    hCtx.moveTo(x, y);
    const sway = (rand() - 0.5) * 10;
    aCtx.quadraticCurveTo(x + sway, y + len * 0.5, x + (rand() - 0.5) * 6, y + len);
    hCtx.quadraticCurveTo(x + sway, y + len * 0.5, x + (rand() - 0.5) * 6, y + len);
    aCtx.stroke();
    hCtx.stroke();
  }

  return packPBR(albedoC, heightC, roughC, 2, 2, 2.4);
}

/** Photovoltaic blue solar panel grid texture. */
export function createSolarPanelTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#10448a');
  grad.addColorStop(0.5, '#1d66bc');
  grad.addColorStop(1, '#0d366d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const cols = 6;
  const rows = 4;
  const cw = 256 / cols;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(col * cw + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }

  ctx.strokeStyle = 'rgba(222, 240, 255, 0.92)';
  ctx.lineWidth = 3;
  for (let col = 0; col <= cols; col++) {
    ctx.beginPath();
    ctx.moveTo(col * cw, 0);
    ctx.lineTo(col * cw, 256);
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * rh);
    ctx.lineTo(256, r * rh);
    ctx.stroke();
  }

  return makeTex(c, 1, 1, true);
}

/** Eco-city modern glass building facade texture. */
export function createEcoFacadeTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#e6f5fa');
  grad.addColorStop(1, '#c0dce8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const rand = mulberry32(42);
  const cols = 6;
  const rows = 10;
  const pad = 4;
  const cw = 256 / cols;
  const rh = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const tint = rand();
      ctx.fillStyle =
        tint > 0.72
          ? 'rgba(68, 134, 166, 0.8)'
          : tint > 0.35
          ? 'rgba(104, 168, 194, 0.68)'
          : 'rgba(150, 214, 198, 0.7)';
      ctx.fillRect(col * cw + pad, r * rh + pad, cw - pad * 2, rh - pad * 2);
    }
  }

  return makeTex(c, 1, 1, true);
}

/** Dreamy feathered cloud puff sprite with crisp bright core and smooth outer mist falloff. */
export function createCloudPuffTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  grad.addColorStop(0.36, 'rgba(244, 250, 255, 0.88)');
  grad.addColorStop(0.64, 'rgba(218, 238, 252, 0.45)');
  grad.addColorStop(0.86, 'rgba(206, 230, 248, 0.12)');
  grad.addColorStop(1, 'rgba(206, 230, 248, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Wooden EcoQuest trail signpost texture with painted green leaf icon. */
export function createSignpostTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(0, 0, 256, 160);

  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(62, 38, 20, 0.16)' : 'rgba(168, 118, 76, 0.12)';
    ctx.fillRect(0, i * 4.5, 256, 2);
  }

  ctx.fillStyle = '#2fa83d';
  ctx.beginPath();
  ctx.roundRect(78, 24, 100, 112, 22);
  ctx.fill();

  ctx.fillStyle = '#f3fff6';
  ctx.beginPath();
  ctx.moveTo(128, 42);
  ctx.quadraticCurveTo(168, 62, 148, 108);
  ctx.quadraticCurveTo(132, 120, 116, 110);
  ctx.quadraticCurveTo(96, 72, 128, 42);
  ctx.fill();

  ctx.strokeStyle = '#2fa83d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 118);
  ctx.lineTo(128, 62);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
