import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  PLANTATION_CENTER,
  STREAM_CURVE,
  fbm2D,
  getEdgeRadius,
  getStreamDistance,
  getStreamWidth,
  getTerrainHeight,
} from '../three/islandMath';
import { createGrassPBRTextures, createRockPBRTextures } from '../three/proceduralTextures';

/** High-resolution sculpted polar terrain disc with PBR grass & baked AO. */
function buildTopTerrainGeometry(): THREE.BufferGeometry {
  const rings = 50;
  const segs = 108;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const colorSunGrass = new THREE.Color('#7ec948');
  const colorMeadow = new THREE.Color('#4a9e36');
  const colorDeepMoss = new THREE.Color('#2c7432');
  const colorBankDirt = new THREE.Color('#a0845c');
  const colorRiverBed = new THREE.Color('#456e78');
  const colorPlantSoil = new THREE.Color('#64452c');
  const tmpColor = new THREE.Color();

  for (let r = 0; r <= rings; r++) {
    const rFrac = r / rings;
    for (let s = 0; s <= segs; s++) {
      const sFrac = s / segs;
      const theta = sFrac * Math.PI * 2;
      const maxR = getEdgeRadius(theta);
      const rad = rFrac * maxR;
      const x = Math.cos(theta) * rad;
      const z = Math.sin(theta) * rad;
      const y = getTerrainHeight(x, z);

      positions.push(x, y, z);
      uvs.push(x * 0.25 + 0.5, z * 0.25 + 0.5);

      const n = fbm2D(x * 0.95 + 1.2, z * 0.95 - 0.7, 4) * 0.5 + 0.5;
      const sunBlend = THREE.MathUtils.clamp(n * 0.85 + y * 0.42, 0, 1);
      tmpColor.copy(colorMeadow).lerp(colorSunGrass, sunBlend);

      // Crevice & rim ambient occlusion
      if (rFrac > 0.72) {
        tmpColor.lerp(colorDeepMoss, THREE.MathUtils.smoothstep(rFrac, 0.72, 1.0) * 0.52);
      }

      const { dist, t } = getStreamDistance(x, z);
      const sw = getStreamWidth(t);
      if (dist < sw * 1.4) {
        tmpColor.lerp(colorBankDirt, (1 - THREE.MathUtils.smoothstep(dist, sw * 0.68, sw * 1.4)) * 0.62);
      }
      if (dist < sw * 0.86) {
        tmpColor.lerp(colorRiverBed, (1 - THREE.MathUtils.smoothstep(dist, 0, sw * 0.86)) * 0.85);
      }

      // Tilled soil patches beneath both planting groups
      const pDist = Math.hypot(x - PLANTATION_CENTER.x, z - PLANTATION_CENTER.y);
      if (pDist < 0.54) {
        tmpColor.lerp(colorPlantSoil, (1 - THREE.MathUtils.smoothstep(pDist, 0.16, 0.54)) * 0.86);
      }
      const p2Dist = Math.hypot(x - -1.35, z - -1.05);
      if (p2Dist < 0.5) {
        tmpColor.lerp(colorPlantSoil, (1 - THREE.MathUtils.smoothstep(p2Dist, 0.14, 0.5)) * 0.82);
      }

      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const stride = segs + 1;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Deeper, substantial rounded hemisphere globe base with realistic geological
 * soil cross-section strata (moss lip → topsoil → warm subsoil → slate bedrock)
 * and baked crevice AO.
 */
function buildGlobeBaseGeometry(): THREE.BufferGeometry {
  const rings = 40;
  const segs = 108;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const colorRimGrass = new THREE.Color('#3b8433');
  const colorTopsoil = new THREE.Color('#6b4f36');
  const colorSubsoil = new THREE.Color('#8f7254');
  const colorBedrock = new THREE.Color('#7f7a72');
  const colorDeepRock = new THREE.Color('#5a5652');
  const colorMossPatch = new THREE.Color('#4d7d41');
  const tmpColor = new THREE.Color();

  for (let r = 0; r <= rings; r++) {
    const v = r / rings; // 0 = upper grass rim, 1 = rounded bottom pole
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const theta = u * Math.PI * 2;
      const topR = getEdgeRadius(theta);
      const topX = Math.cos(theta) * topR;
      const topZ = Math.sin(theta) * topR;
      const topY = getTerrainHeight(topX, topZ);

      // Full, grand rounded globe underside (depth 2.52)
      const phi = v * (Math.PI * 0.5);
      const baseScale = Math.cos(phi);
      const depth = Math.pow(Math.sin(phi), 0.88) * 2.52;

      // Natural craggy geological relief (smooth organic rock ledges)
      const n1 = fbm2D(Math.cos(theta) * 2.2 + v * 1.4, Math.sin(theta) * 2.2 - v * 1.6, 4);
      const ledge = Math.sin(v * 14.0 + n1 * 2.4) * 0.032 * Math.sin(v * Math.PI);

      // Carve subtle chute behind the waterfall
      const angleDiff = Math.atan2(
        Math.sin(theta - Math.PI * 0.51),
        Math.cos(theta - Math.PI * 0.51)
      );
      const wfChannel = Math.exp(-(angleDiff * angleDiff) / 0.05) * 0.14 * Math.sin(v * Math.PI);

      const radScale = Math.max(
        0.02,
        baseScale + (n1 * 0.12 + ledge) * Math.sin(v * Math.PI) - wfChannel
      );
      const x = Math.cos(theta) * topR * radScale;
      const z = Math.sin(theta) * topR * radScale;
      const y = r === 0 ? topY : topY - depth + n1 * 0.14 * Math.sin(v * Math.PI);

      positions.push(x, y, z);
      uvs.push(u * 3.0, v * 2.0);

      // Geological soil cross-section: moss → dark topsoil → warm clay → granite bedrock → AO base
      const mossNoise = fbm2D(x * 0.9 + 2.1, y * 1.1 - z * 0.6, 3) * 0.5 + 0.5;
      if (v < 0.09) {
        tmpColor.copy(colorRimGrass).lerp(colorTopsoil, v / 0.09);
      } else if (v < 0.24) {
        tmpColor.copy(colorTopsoil).lerp(colorSubsoil, (v - 0.09) / 0.15);
      } else if (v < 0.56) {
        tmpColor.copy(colorSubsoil).lerp(colorBedrock, (v - 0.24) / 0.32);
      } else {
        tmpColor.copy(colorBedrock).lerp(colorDeepRock, (v - 0.56) / 0.44);
      }

      // Natural mossy veins running down sunlit rock facets
      if (mossNoise > 0.56 && v > 0.06 && v < 0.68) {
        tmpColor.lerp(colorMossPatch, (mossNoise - 0.56) * 1.45 * (1 - v * 0.7));
      }

      // Subtle crevice AO darkening in concave relief valleys
      if (n1 < 0) {
        tmpColor.multiplyScalar(1 + n1 * 0.18);
      }

      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const stride = segs + 1;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Smooth organically sculpted natural boulder geometry (high-poly, zero low-poly facets). */
function buildNaturalBoulderGeometry(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, 3);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const disp =
      1 +
      Math.sin(x * 2.6 + z * 2.1) * 0.1 +
      Math.cos(y * 3.1 - x * 2.3) * 0.08 +
      Math.sin(z * 4.4 + y * 2.9) * 0.05;
    pos.setXYZ(i, x * disp, y * disp * 0.72, z * disp);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function IslandTerrain() {
  const grassPBR = useMemo(() => createGrassPBRTextures(), []);
  const rockPBR = useMemo(() => createRockPBRTextures(), []);
  const topGeo = useMemo(() => buildTopTerrainGeometry(), []);
  const bottomGeo = useMemo(() => buildGlobeBaseGeometry(), []);
  const boulderGeo = useMemo(() => buildNaturalBoulderGeometry(), []);

  // Embedded natural geological rock formations FUSED 65% into the globe's underside
  const attachedBaseRocks = useMemo(() => {
    const list: Array<{
      pos: [number, number, number];
      scale: [number, number, number];
      rot: [number, number, number];
      color: string;
    }> = [];
    const palette = ['#8f8679', '#7d7870', '#9c8f7d', '#6e6a64', '#7a8374'];

    for (let i = 0; i < 24; i++) {
      const theta = (i / 24) * Math.PI * 2 + (i % 3) * 0.09;
      // Keep the front waterfall chute completely unobstructed
      const wfDiff = Math.abs(
        Math.atan2(Math.sin(theta - Math.PI * 0.51), Math.cos(theta - Math.PI * 0.51))
      );
      if (wfDiff < 0.34) continue;

      const v = 0.24 + (i % 4) * 0.14;
      const phi = v * (Math.PI * 0.5);
      // Embed deep into the hemisphere hull (0.86 factor) so rocks look physically attached!
      const r = getEdgeRadius(theta) * Math.cos(phi) * 0.87;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const y = getTerrainHeight(Math.cos(theta) * getEdgeRadius(theta), Math.sin(theta) * getEdgeRadius(theta)) - Math.pow(Math.sin(phi), 0.88) * 2.48;

      const base = 0.38 + (i % 3) * 0.14;
      list.push({
        pos: [x, y, z],
        scale: [base * 1.45, base * 0.88, base * 1.2],
        rot: [0.25 * (i % 3), theta + 0.4, 0.18 * (i % 2)],
        color: palette[i % palette.length],
      });
    }
    return list;
  }, []);

  // Small worn cobbles tucked neatly along the flowing stream banks
  const bankRocks = useMemo(() => {
    const items: Array<{
      pos: [number, number, number];
      scale: [number, number, number];
      rot: [number, number, number];
      color: string;
    }> = [];
    const palette = ['#9ea09a', '#8c8a83', '#b0aba1', '#7d897e'];

    for (let i = 0; i < 34; i++) {
      const t = 0.06 + (i / 34) * 0.88;
      const p = STREAM_CURVE.getPoint(t);
      const side = i % 2 === 0 ? 1 : -1;
      const offset = getStreamWidth(t) * (0.94 + ((i * 17) % 10) * 0.03);
      const x = p.x + side * offset;
      const z = p.z + ((i % 3) - 1) * 0.07;
      const y = getTerrainHeight(x, z) - 0.015;
      const baseScale = 0.058 + (i % 4) * 0.024;
      items.push({
        pos: [x, y, z],
        scale: [baseScale * 1.32, baseScale * 0.78, baseScale * 1.05],
        rot: [(i * 0.3) % 0.4, (i * 1.3) % 6, (i * 0.2) % 0.3],
        color: palette[i % palette.length],
      });
    }
    return items;
  }, []);

  useEffect(() => {
    return () => {
      grassPBR.dispose();
      rockPBR.dispose();
      topGeo.dispose();
      bottomGeo.dispose();
      boulderGeo.dispose();
    };
  }, [grassPBR, rockPBR, topGeo, bottomGeo, boulderGeo]);

  return (
    <group name="island-terrain">
      {/* Upper meadow terrain with PBR albedo, normal, bump & roughness maps */}
      <mesh geometry={topGeo} receiveShadow castShadow>
        <meshStandardMaterial
          map={grassPBR.map}
          normalMap={grassPBR.normalMap}
          normalScale={new THREE.Vector2(0.95, 0.95)}
          bumpMap={grassPBR.bumpMap}
          bumpScale={0.035}
          roughnessMap={grassPBR.roughnessMap}
          roughness={0.94}
          metalness={0.0}
          vertexColors
        />
      </mesh>

      {/* Substantial rounded soil cross-section & bedrock globe underside */}
      <mesh geometry={bottomGeo} receiveShadow castShadow>
        <meshStandardMaterial
          map={rockPBR.map}
          normalMap={rockPBR.normalMap}
          normalScale={new THREE.Vector2(1.25, 1.25)}
          bumpMap={rockPBR.bumpMap}
          bumpScale={0.06}
          roughnessMap={rockPBR.roughnessMap}
          roughness={0.93}
          metalness={0.02}
          vertexColors
        />
      </mesh>

      {/* Attached sculpted stone outcrops fused seamlessly into the globe's base */}
      {attachedBaseRocks.map((rk, idx) => (
        <mesh
          key={`base-rock-${idx}`}
          geometry={boulderGeo}
          position={rk.pos}
          rotation={rk.rot}
          scale={rk.scale}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={rk.color}
            map={rockPBR.map}
            normalMap={rockPBR.normalMap}
            normalScale={new THREE.Vector2(1.1, 1.1)}
            bumpMap={rockPBR.bumpMap}
            bumpScale={0.05}
            roughnessMap={rockPBR.roughnessMap}
            roughness={0.92}
            metalness={0.02}
          />
        </mesh>
      ))}

      {/* Smooth water-worn shoreline cobbles */}
      {bankRocks.map((rock, idx) => (
        <mesh
          key={`cobble-${idx}`}
          geometry={boulderGeo}
          position={rock.pos}
          rotation={rock.rot}
          scale={rock.scale}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={rock.color}
            normalMap={rockPBR.normalMap}
            normalScale={new THREE.Vector2(0.7, 0.7)}
            roughnessMap={rockPBR.roughnessMap}
            roughness={0.82}
            metalness={0.03}
          />
        </mesh>
      ))}
    </group>
  );
}
