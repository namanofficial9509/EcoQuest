import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CLEANUP_CENTER,
  ECO_CITY_CENTER,
  PLANTATION_CENTER,
  SOLAR_CENTER,
  getEdgeRadius,
  getStreamDistance,
  getStreamWidth,
  getTerrainHeight,
} from '../three/islandMath';
import { createBarkPBRTextures } from '../three/proceduralTextures';

interface TreePlacement {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotY: number;
  tint: string;
}

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Higher-poly organically ruffled foliage puff for realistic volumetric crowns. */
function buildOrganicCrownGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 20, 16);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bump =
      1 +
      Math.sin(x * 3.8 + y * 2.4) * 0.08 +
      Math.cos(z * 4.2 - x * 2.2) * 0.07 +
      Math.sin(y * 5.2 + z * 3.1) * 0.05;
    pos.setXYZ(i, x * bump, y * bump * 0.88, z * bump);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Soft layered conifer bough tier with natural droop. */
function buildSoftPineTierGeometry(): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(1, 1, 20, 6);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.05) {
      const ang = Math.atan2(z, x);
      const droop = 1 + Math.sin(ang * 7.0 + y * 3.0) * 0.095;
      const flare = 1 + (0.5 - y) * 0.16;
      pos.setXYZ(i, x * droop * flare, y, z * droop * flare);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function buildGrassTuftGeometry(): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(0.032, 0.17, 6);
  geo.translate(0, 0.08, 0);
  return geo;
}

function isClearForVegetation(x: number, z: number, radiusPadding = 0.0): boolean {
  const theta = Math.atan2(z, x);
  const edgeR = getEdgeRadius(theta) - 0.36 - radiusPadding;
  if (Math.hypot(x, z) > edgeR) return false;

  const { dist, t } = getStreamDistance(x, z);
  if (dist < getStreamWidth(t) + 0.3 + radiusPadding) return false;

  if (Math.hypot(x - PLANTATION_CENTER.x, z - PLANTATION_CENTER.y) < 0.96) return false;
  if (Math.hypot(x - -1.35, z - -1.05) < 0.88) return false;
  if (Math.hypot(x - CLEANUP_CENTER.x, z - CLEANUP_CENTER.y) < 0.84) return false;
  if (Math.hypot(x - 0.02, z - -1.08) < 0.8) return false;
  if (Math.hypot(x - ECO_CITY_CENTER.x, z - ECO_CITY_CENTER.y) < 0.78) return false;
  if (Math.hypot(x - SOLAR_CENTER.x, z - SOLAR_CENTER.y) < 0.65) return false;
  if (x > -1.7 && x < 0.45 && z > 1.35) return false;

  return true;
}

/** Attach vertex-shader wind sway to a physical material safely via onBeforeCompile. */
function applyWindShader(
  mat: THREE.MeshPhysicalMaterial,
  uniformRef: { value: number },
  strength: number,
  freq: number
) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = uniformRef;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float hMask = clamp(position.y + 0.5, 0.0, 1.5);
        #ifdef USE_INSTANCING
          vec3 wSeed = instanceMatrix[3].xyz;
        #else
          vec3 wSeed = vec3(0.0);
        #endif
        float gust = sin(uWindTime * ${freq.toFixed(2)} + wSeed.x * 1.9 + wSeed.z * 1.4);
        transformed.x += gust * hMask * ${strength.toFixed(4)};
        transformed.z += cos(uWindTime * ${(freq * 0.8).toFixed(2)} + wSeed.z * 1.6) * hMask * ${(strength * 0.65).toFixed(4)};`
      );
  };
  mat.customProgramCacheKey = () => `eco-wind-${strength}-${freq}`;
}

export default function IslandVegetation() {
  const oakTrunkRef = useRef<THREE.InstancedMesh>(null);
  const oakCrownARef = useRef<THREE.InstancedMesh>(null);
  const oakCrownBRef = useRef<THREE.InstancedMesh>(null);
  const oakCrownCRef = useRef<THREE.InstancedMesh>(null);
  const oakCrownTopRef = useRef<THREE.InstancedMesh>(null);

  const pineTrunkRef = useRef<THREE.InstancedMesh>(null);
  const pineLowerRef = useRef<THREE.InstancedMesh>(null);
  const pineMidRef = useRef<THREE.InstancedMesh>(null);
  const pineTopRef = useRef<THREE.InstancedMesh>(null);

  const bushRef = useRef<THREE.InstancedMesh>(null);
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);

  const windTimeRef = useMemo(() => ({ value: 0 }), []);

  const barkPBR = useMemo(() => createBarkPBRTextures(), []);
  const crownGeo = useMemo(() => buildOrganicCrownGeometry(), []);
  const pineTierGeo = useMemo(() => buildSoftPineTierGeometry(), []);
  const grassTuftGeo = useMemo(() => buildGrassTuftGeometry(), []);

  // Subsurface-scattered wind-animated foliage material
  const foliageMat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      roughness: 0.78,
      metalness: 0.0,
      sheen: 0.45,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color('#c2f772'),
    });
    applyWindShader(m, windTimeRef, 0.045, 1.55);
    return m;
  }, [windTimeRef]);

  const grassBladeMat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      roughness: 0.84,
      metalness: 0.0,
      sheen: 0.38,
      sheenColor: new THREE.Color('#b8f564'),
    });
    applyWindShader(m, windTimeRef, 0.085, 2.35);
    return m;
  }, [windTimeRef]);

  useFrame((_, delta) => {
    windTimeRef.value += Math.min(delta, 0.05);
  });

  const { oaks, pines, bushes, grasses, flowers, cliffMoss } = useMemo(() => {
    const rand = seededRand(2028);
    const oakList: TreePlacement[] = [];
    const pineList: TreePlacement[] = [];
    const bushList: TreePlacement[] = [];
    const grassList: Array<{ x: number; y: number; z: number; scale: number; rotY: number; tint: string }> = [];
    const flowerList: Array<{ x: number; y: number; z: number; scale: number; color: string }> = [];

    const greenTints = ['#48a334', '#5eb83e', '#3c8d32', '#6ec445', '#327b33'];
    const pineTints = ['#2e6f35', '#3a823b', '#265c2e', '#458d3f'];

    const curatedOaks: Array<[number, number, number]> = [
      [-2.18, 0.52, 0.98],
      [-2.28, -0.35, 1.12],
      [-0.65, -2.1, 0.96],
      [2.16, -0.95, 0.94],
      [2.26, 0.25, 0.85],
      [2.05, 1.65, 0.84],
      [-1.98, 1.48, 0.78],
    ];

    curatedOaks.forEach(([x, z, sc], idx) => {
      oakList.push({
        x,
        y: getTerrainHeight(x, z) - 0.04,
        z,
        scale: sc,
        rotY: rand() * Math.PI * 2,
        tint: greenTints[idx % greenTints.length],
      });
    });

    for (let i = 0; i < 160; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 2.88;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (!isClearForVegetation(x, z, 0.12)) continue;

      if (z < 0.3 && pineList.length < 16 && rand() > 0.38) {
        pineList.push({
          x,
          y: getTerrainHeight(x, z) - 0.04,
          z,
          scale: 0.68 + rand() * 0.48,
          rotY: rand() * Math.PI * 2,
          tint: pineTints[pineList.length % pineTints.length],
        });
      } else if (oakList.length < 18) {
        oakList.push({
          x,
          y: getTerrainHeight(x, z) - 0.04,
          z,
          scale: 0.55 + rand() * 0.42,
          rotY: rand() * Math.PI * 2,
          tint: greenTints[oakList.length % greenTints.length],
        });
      }
    }

    for (let i = 0; i < 240; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 3.0;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (!isClearForVegetation(x, z, -0.18)) continue;
      if (bushList.length >= 64) break;
      bushList.push({
        x,
        y: getTerrainHeight(x, z) + 0.015,
        z,
        scale: 0.088 + rand() * 0.092,
        rotY: rand() * Math.PI * 2,
        tint: greenTints[Math.floor(rand() * greenTints.length)],
      });
    }

    const grassTints = ['#55b537', '#6ec744', '#409432', '#7cd14b'];
    for (let i = 0; i < 420; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 3.05;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const { dist, t } = getStreamDistance(x, z);
      if (dist < getStreamWidth(t) + 0.06) continue;
      if (Math.hypot(x, z) > getEdgeRadius(a) - 0.16) continue;
      if (grassList.length >= 210) break;
      grassList.push({
        x,
        y: getTerrainHeight(x, z) - 0.012,
        z,
        scale: 0.65 + rand() * 0.72,
        rotY: rand() * Math.PI * 2,
        tint: grassTints[Math.floor(rand() * grassTints.length)],
      });
    }

    const flowerPalette = ['#fff6ad', '#ffe0f2', '#ffffff', '#b3f2ce', '#ffe478'];
    for (let i = 0; i < 62; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.55 + rand() * 2.25;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const { dist, t } = getStreamDistance(x, z);
      if (dist < getStreamWidth(t) + 0.14) continue;
      if (Math.hypot(x, z) > getEdgeRadius(a) - 0.24) continue;
      flowerList.push({
        x,
        y: getTerrainHeight(x, z) + 0.032,
        z,
        scale: 0.025 + rand() * 0.018,
        color: flowerPalette[i % flowerPalette.length],
      });
    }

    const mossList: Array<{ pos: [number, number, number]; scale: [number, number, number]; color: string }> = [];
    for (let i = 0; i < 48; i++) {
      const theta = (i / 48) * Math.PI * 2;
      const diff = Math.abs(Math.atan2(Math.sin(theta - Math.PI * 0.51), Math.cos(theta - Math.PI * 0.51)));
      if (diff < 0.26) continue;
      const r = getEdgeRadius(theta) * 0.985;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const y = getTerrainHeight(x, z) - 0.045;
      const sc = 0.12 + (i % 4) * 0.03;
      mossList.push({
        pos: [x, y, z],
        scale: [sc * 1.55, sc * 0.56, sc * 1.3],
        color: greenTints[i % greenTints.length],
      });
    }

    return {
      oaks: oakList,
      pines: pineList,
      bushes: bushList,
      grasses: grassList,
      flowers: flowerList,
      cliffMoss: mossList,
    };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    oaks.forEach((t, i) => {
      dummy.position.set(t.x, t.y + 0.22 * t.scale, t.z);
      dummy.rotation.set(0, t.rotY, 0.03);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      oakTrunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 0.44 * t.scale, t.z);
      dummy.scale.set(0.24 * t.scale, 0.18 * t.scale, 0.24 * t.scale);
      dummy.updateMatrix();
      oakCrownARef.current?.setMatrixAt(i, dummy.matrix);
      oakCrownARef.current?.setColorAt(i, color.set(t.tint).multiplyScalar(0.84));

      dummy.position.set(
        t.x + Math.cos(t.rotY) * 0.13 * t.scale,
        t.y + 0.49 * t.scale,
        t.z + Math.sin(t.rotY) * 0.13 * t.scale
      );
      dummy.scale.set(0.18 * t.scale, 0.15 * t.scale, 0.18 * t.scale);
      dummy.updateMatrix();
      oakCrownBRef.current?.setMatrixAt(i, dummy.matrix);
      oakCrownBRef.current?.setColorAt(i, color.set(t.tint));

      dummy.position.set(
        t.x + Math.cos(t.rotY + 2.2) * 0.12 * t.scale,
        t.y + 0.48 * t.scale,
        t.z + Math.sin(t.rotY + 2.2) * 0.12 * t.scale
      );
      dummy.scale.set(0.17 * t.scale, 0.15 * t.scale, 0.17 * t.scale);
      dummy.updateMatrix();
      oakCrownCRef.current?.setMatrixAt(i, dummy.matrix);
      oakCrownCRef.current?.setColorAt(i, color.set(t.tint).offsetHSL(0.01, 0.02, 0.04));

      dummy.position.set(t.x, t.y + 0.6 * t.scale, t.z);
      dummy.scale.set(0.19 * t.scale, 0.16 * t.scale, 0.19 * t.scale);
      dummy.updateMatrix();
      oakCrownTopRef.current?.setMatrixAt(i, dummy.matrix);
      oakCrownTopRef.current?.setColorAt(i, color.set(t.tint).offsetHSL(0.025, 0.06, 0.1));
    });

    [oakTrunkRef, oakCrownARef, oakCrownBRef, oakCrownCRef, oakCrownTopRef].forEach((ref) => {
      if (!ref.current) return;
      ref.current.instanceMatrix.needsUpdate = true;
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    });

    pines.forEach((t, i) => {
      dummy.position.set(t.x, t.y + 0.16 * t.scale, t.z);
      dummy.rotation.set(0, t.rotY, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      pineTrunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 0.36 * t.scale, t.z);
      dummy.scale.set(0.25 * t.scale, 0.34 * t.scale, 0.25 * t.scale);
      dummy.updateMatrix();
      pineLowerRef.current?.setMatrixAt(i, dummy.matrix);
      pineLowerRef.current?.setColorAt(i, color.set(t.tint).multiplyScalar(0.86));

      dummy.position.set(t.x, t.y + 0.56 * t.scale, t.z);
      dummy.scale.set(0.2 * t.scale, 0.32 * t.scale, 0.2 * t.scale);
      dummy.updateMatrix();
      pineMidRef.current?.setMatrixAt(i, dummy.matrix);
      pineMidRef.current?.setColorAt(i, color.set(t.tint));

      dummy.position.set(t.x, t.y + 0.74 * t.scale, t.z);
      dummy.scale.set(0.13 * t.scale, 0.28 * t.scale, 0.13 * t.scale);
      dummy.updateMatrix();
      pineTopRef.current?.setMatrixAt(i, dummy.matrix);
      pineTopRef.current?.setColorAt(i, color.set(t.tint).offsetHSL(0.02, 0.05, 0.09));
    });

    [pineTrunkRef, pineLowerRef, pineMidRef, pineTopRef].forEach((ref) => {
      if (!ref.current) return;
      ref.current.instanceMatrix.needsUpdate = true;
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    });

    bushes.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(0, b.rotY, 0);
      dummy.scale.set(b.scale * 1.35, b.scale * 0.74, b.scale * 1.15);
      dummy.updateMatrix();
      bushRef.current?.setMatrixAt(i, dummy.matrix);
      bushRef.current?.setColorAt(i, color.set(b.tint));
    });
    if (bushRef.current) {
      bushRef.current.instanceMatrix.needsUpdate = true;
      if (bushRef.current.instanceColor) bushRef.current.instanceColor.needsUpdate = true;
    }

    grasses.forEach((g, i) => {
      dummy.position.set(g.x, g.y, g.z);
      dummy.rotation.set(((i % 3) - 1) * 0.12, g.rotY, (((i + 1) % 3) - 1) * 0.1);
      dummy.scale.setScalar(g.scale);
      dummy.updateMatrix();
      grassRef.current?.setMatrixAt(i, dummy.matrix);
      grassRef.current?.setColorAt(i, color.set(g.tint));
    });
    if (grassRef.current) {
      grassRef.current.instanceMatrix.needsUpdate = true;
      if (grassRef.current.instanceColor) grassRef.current.instanceColor.needsUpdate = true;
    }

    flowers.forEach((f, i) => {
      dummy.position.set(f.x, f.y, f.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(f.scale);
      dummy.updateMatrix();
      flowerRef.current?.setMatrixAt(i, dummy.matrix);
      flowerRef.current?.setColorAt(i, color.set(f.color));
    });
    if (flowerRef.current) {
      flowerRef.current.instanceMatrix.needsUpdate = true;
      if (flowerRef.current.instanceColor) flowerRef.current.instanceColor.needsUpdate = true;
    }
  }, [oaks, pines, bushes, grasses, flowers]);

  useEffect(() => {
    return () => {
      barkPBR.dispose();
      crownGeo.dispose();
      pineTierGeo.dispose();
      grassTuftGeo.dispose();
      foliageMat.dispose();
      grassBladeMat.dispose();
    };
  }, [barkPBR, crownGeo, pineTierGeo, grassTuftGeo, foliageMat, grassBladeMat]);

  return (
    <group name="island-vegetation">
      {/* Multi-lobe organic oak trees with furrowed PBR bark & wind-animated leaf SSS */}
      <instancedMesh ref={oakTrunkRef} args={[undefined, undefined, oaks.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.028, 0.058, 0.48, 12]} />
        <meshStandardMaterial
          map={barkPBR.map}
          normalMap={barkPBR.normalMap}
          normalScale={new THREE.Vector2(1.2, 1.2)}
          bumpMap={barkPBR.bumpMap}
          bumpScale={0.04}
          roughnessMap={barkPBR.roughnessMap}
          roughness={0.94}
        />
      </instancedMesh>
      <instancedMesh ref={oakCrownARef} args={[crownGeo, foliageMat, oaks.length]} castShadow receiveShadow />
      <instancedMesh ref={oakCrownBRef} args={[crownGeo, foliageMat, oaks.length]} castShadow receiveShadow />
      <instancedMesh ref={oakCrownCRef} args={[crownGeo, foliageMat, oaks.length]} castShadow receiveShadow />
      <instancedMesh ref={oakCrownTopRef} args={[crownGeo, foliageMat, oaks.length]} castShadow receiveShadow />

      {/* 3-tier lush conifers with PBR bark & wind-animated boughs */}
      <instancedMesh ref={pineTrunkRef} args={[undefined, undefined, pines.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.026, 0.046, 0.34, 10]} />
        <meshStandardMaterial
          map={barkPBR.map}
          normalMap={barkPBR.normalMap}
          bumpMap={barkPBR.bumpMap}
          bumpScale={0.035}
          roughnessMap={barkPBR.roughnessMap}
          roughness={0.94}
        />
      </instancedMesh>
      <instancedMesh ref={pineLowerRef} args={[pineTierGeo, foliageMat, pines.length]} castShadow receiveShadow />
      <instancedMesh ref={pineMidRef} args={[pineTierGeo, foliageMat, pines.length]} castShadow receiveShadow />
      <instancedMesh ref={pineTopRef} args={[pineTierGeo, foliageMat, pines.length]} castShadow receiveShadow />

      {/* Smooth organic wind-swaying shrubs */}
      <instancedMesh ref={bushRef} args={[crownGeo, foliageMat, bushes.length]} castShadow receiveShadow />

      {/* Vertex-shader wind-animated grass blades */}
      <instancedMesh ref={grassRef} args={[grassTuftGeo, grassBladeMat, grasses.length]} receiveShadow />

      {/* Wildflowers */}
      <instancedMesh ref={flowerRef} args={[undefined, undefined, flowers.length]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial roughness={0.62} />
      </instancedMesh>

      {/* Soft mossy cliff-lip cushions */}
      {cliffMoss.map((m, i) => (
        <mesh key={`moss-${i}`} geometry={crownGeo} position={m.pos} scale={m.scale} castShadow receiveShadow>
          <meshStandardMaterial color={m.color} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}
