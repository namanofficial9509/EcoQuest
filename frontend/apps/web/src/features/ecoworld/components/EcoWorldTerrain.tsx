import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createGrassPBRTextures,
  createRockPBRTextures,
  createSolarPanelTexture,
} from '../../landing/three/proceduralTextures';
import {
  createGrassBladeGeometry,
  createOrganicCanopyGeometry,
  createStrataCrossSectionPBRTextures,
  createWoodPlankPBRTextures,
} from '../three/ecoWorldTextures';
import {
  getRiverCenterX,
  getWorldHeight,
  MOCK_INFRASTRUCTURE,
  type SelectedWorldObject,
} from '../data/ecoWorldData';
import { pointerClickGuard } from '../data/ecoWorldRegistry';

interface EcoWorldTerrainProps {
  gentleMotion: boolean;
  onSelectObject: (
    obj: SelectedWorldObject,
    focusPos: [number, number, number],
    zoomClose?: boolean
  ) => void;
}

const GRASS_VERT = /* glsl */ `
  uniform float uTime;
  varying float vTip;
  varying vec3 vColor;
  void main() {
    vTip = uv.y;
    #ifdef USE_INSTANCING_COLOR
      vColor = instanceColor;
    #else
      vColor = vec3(0.42, 0.64, 0.28);
    #endif
    vec3 pos = position;
    vec4 instOrigin = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float sway = sin(instOrigin.x * 0.42 + uTime * 1.65) * 0.14
               + cos(instOrigin.z * 0.38 - uTime * 1.25) * 0.09;
    float weight = uv.y * uv.y;
    pos.x += sway * weight;
    pos.z += sway * 0.55 * weight;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(pos, 1.0);
  }
`;

const GRASS_FRAG = /* glsl */ `
  varying float vTip;
  varying vec3 vColor;
  void main() {
    vec3 rootCol = vColor * 0.52;
    vec3 tipCol = mix(vColor, vec3(0.76, 0.86, 0.42), 0.34);
    vec3 col = mix(rootCol, tipCol, smoothstep(0.0, 1.0, vTip));
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Helper: returns true if (x, z) is on a bare dirt/gravel path around cabin, bridge, or stations. */
function isOnDirtPath(x: number, z: number): boolean {
  // Eco-Cabin patio perimeter & front walkway
  if (Math.hypot(x, z + 2.2) < 3.6) return true;
  // Path curving from cabin front doorway to wooden bridge
  if (z > -0.35 && z < 1.55 && x > -0.9 && x < getRiverCenterX(0.6) + 2.8) return true;
  // Recycling hub cleared gravel pad
  if (Math.hypot(x - 8.8, z + 2.5) < 2.85) return true;
  // Awareness pavilion cleared terrace
  if (Math.hypot(x - 7.6, z - 5.4) < 3.0) return true;
  // Solar ground array pad
  if (Math.hypot(x + 3.2, z + 8.2) < 2.25) return true;
  return false;
}

/**
 * Photorealistic EcoWorld Diorama Terrain:
 * - Multi-octave fBm heightmap (108x96) with wet dark-earth riverbank blending & gravel paths
 * - Stratified floating geological cutaway base (topsoil -> clay subsoil -> fractured granite)
 * - 2,400 GPU wind-sway instanced grass blades avoiding paths, pads & submerged riverbed
 * - Individual weathered timber bridge planks anchored by riverbed pilings
 * - Displaced organic non-clickable perimeter forest & shrubs
 * - Clickable satin-white Wind Turbines & clearcoated Solar Ground Array
 */
export default function EcoWorldTerrain({ gentleMotion, onSelectObject }: EcoWorldTerrainProps) {
  const grassPBR = useMemo(() => createGrassPBRTextures(), []);
  const rockPBR = useMemo(() => createRockPBRTextures(), []);
  const solarTex = useMemo(() => createSolarPanelTexture(), []);
  const strataPBR = useMemo(() => createStrataCrossSectionPBRTextures(), []);
  const bridgeWoodPBR = useMemo(() => createWoodPlankPBRTextures(1.2, 0.5), []);
  const bladeGeo = useMemo(() => createGrassBladeGeometry(), []);
  const bgCanopyGeo = useMemo(
    () => createOrganicCanopyGeometry(2, 3.1, '#7ea445', '#3d7435', '#1d4925'),
    []
  );
  const shrubGeo = useMemo(
    () => createOrganicCanopyGeometry(1, 6.4, '#79a244', '#407536', '#214d26'),
    []
  );

  const grassMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: GRASS_VERT,
        fragmentShader: GRASS_FRAG,
        side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 } },
      }),
    []
  );

  const grassInstRef = useRef<THREE.InstancedMesh>(null);
  const shrubInstRef = useRef<THREE.InstancedMesh>(null);
  const bgTreeRef = useRef<THREE.InstancedMesh>(null);
  const bgTrunkRef = useRef<THREE.InstancedMesh>(null);
  const rotorRefs = useRef<Array<THREE.Group | null>>([]);
  const [hoveredInfra, setHoveredInfra] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      grassPBR.dispose();
      rockPBR.dispose();
      solarTex.dispose();
      strataPBR.dispose();
      bridgeWoodPBR.dispose();
      bladeGeo.dispose();
      bgCanopyGeo.dispose();
      shrubGeo.dispose();
      grassMat.dispose();
    };
  }, [
    grassPBR,
    rockPBR,
    solarTex,
    strataPBR,
    bridgeWoodPBR,
    bladeGeo,
    bgCanopyGeo,
    shrubGeo,
    grassMat,
  ]);

  // Sculpted PBR terrain heightmap with wet riverbank earth & bare gravel paths
  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(40, 34, 108, 96);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getWorldHeight(x, z);
      pos.setY(i, y);

      const distToRiver = Math.abs(x - getRiverCenterX(z));
      const radial = Math.hypot(x * 0.9, z);
      const onPath = isOnDirtPath(x, z);

      if (distToRiver < 1.65) {
        c.set('#44392b'); // dark wet submerged riverbed
      } else if (distToRiver < 2.25) {
        c.set('#5e503d'); // wet dark-earth waterline bank
      } else if (distToRiver < 3.05) {
        c.set('#877a61'); // damp sandy gravel bank transition
      } else if (onPath) {
        c.set('#a39478'); // warm compacted dirt/gravel path
      } else if (radial > 15.2) {
        c.set('#6d6a62'); // weathered cliffside rim
      } else if (y > 1.55) {
        c.set('#6d8c4f'); // sunlit olive hilltop meadow
      } else if (y > 0.72) {
        c.set('#5c894a'); // balanced valley green
      } else {
        c.set('#4a7740'); // deeper emerald hollow
      }
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Displaced stratified geological island cutaway cross-section
  const strataGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(17.9, 12.6, 4.4, 48, 8, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const rad = Math.hypot(x, z);
      if (rad > 1.5) {
        const ang = Math.atan2(z, x);
        // Sculpted rocky ledge bulges along cross-section wall
        const strataStep = Math.sin(y * 2.4) * 0.28;
        const cliffNoise =
          Math.sin(ang * 5.0 + y * 0.9) * 0.55 + Math.cos(ang * 9.0 - y * 1.4) * 0.28;
        const scale = 1 + (strataStep + cliffNoise) / Math.max(rad, 8);
        pos.setX(i, x * scale);
        pos.setZ(i, z * scale);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      strataGeo.dispose();
    };
  }, [terrainGeo, strataGeo]);

  // 2,400 wind-sway instanced grass blades across rolling hills (avoiding paths & river)
  const grassSpots = useMemo(() => {
    const pts: Array<{ x: number; z: number; s: number; rot: number; tint: number }> = [];
    let seed = 2026;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    let tries = 0;
    while (pts.length < 2400 && tries < 7500) {
      tries++;
      const x = (rand() - 0.5) * 32;
      const z = (rand() - 0.5) * 28;
      if (Math.hypot(x * 0.92, z) > 15.0) continue;
      if (Math.abs(x - getRiverCenterX(z)) < 2.65) continue;
      if (isOnDirtPath(x, z)) continue;
      const y = getWorldHeight(x, z);
      if (y < -0.15) continue;
      pts.push({
        x,
        z,
        s: 0.72 + rand() * 0.72,
        rot: rand() * Math.PI * 2,
        tint: rand(),
      });
    }
    return pts;
  }, []);

  // Decorative background trees (STRICTLY non-clickable)
  const bgForestSpots = useMemo(() => {
    const pts: Array<{ x: number; z: number; s: number; tint: number }> = [];
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 46; i++) {
      const angle = (i / 46) * Math.PI * 2 + (rand() - 0.5) * 0.14;
      const rx = 12.2 + rand() * 4.2;
      const rz = 10.6 + rand() * 3.4;
      const x = Math.cos(angle) * rx;
      const z = Math.sin(angle) * rz;
      if (Math.abs(x - getRiverCenterX(z)) < 3.6) continue;
      if (z > 9.0 && Math.abs(x) < 6.8) continue;
      pts.push({ x, z, s: 0.72 + rand() * 0.65, tint: rand() });
    }
    return pts;
  }, []);

  const shrubSpots = useMemo(() => {
    const pts: Array<{ x: number; z: number; s: number; tint: number }> = [];
    let seed = 919;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 68; i++) {
      const x = (rand() - 0.5) * 24;
      const z = (rand() - 0.5) * 20;
      if (Math.abs(x - getRiverCenterX(z)) < 3.0) continue;
      if (isOnDirtPath(x, z)) continue;
      pts.push({ x, z, s: 0.22 + rand() * 0.28, tint: rand() });
    }
    return pts;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    if (grassInstRef.current) {
      grassSpots.forEach((p, idx) => {
        const y = getWorldHeight(p.x, p.z);
        dummy.position.set(p.x, y - 0.02, p.z);
        dummy.scale.set(0.9 + p.s * 0.35, p.s, 1.0);
        dummy.rotation.set(0, p.rot, 0);
        dummy.updateMatrix();
        grassInstRef.current!.setMatrixAt(idx, dummy.matrix);
        col.set('#4c7e3a').lerp(new THREE.Color('#7ca146'), p.tint);
        grassInstRef.current!.setColorAt(idx, col);
      });
      grassInstRef.current.instanceMatrix.needsUpdate = true;
      if (grassInstRef.current.instanceColor) {
        grassInstRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (bgTreeRef.current && bgTrunkRef.current) {
      bgForestSpots.forEach((p, idx) => {
        const y = getWorldHeight(p.x, p.z);
        dummy.position.set(p.x, y + 0.9 * p.s, p.z);
        dummy.scale.set(0.2 * p.s, 1.8 * p.s, 0.2 * p.s);
        dummy.rotation.set(0, idx * 0.7, 0);
        dummy.updateMatrix();
        bgTrunkRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(p.x, y + 2.25 * p.s, p.z);
        dummy.scale.set(1.16 * p.s, 1.1 * p.s, 1.08 * p.s);
        dummy.rotation.set((p.tint - 0.5) * 0.14, idx * 1.1, (p.tint - 0.5) * 0.12);
        dummy.updateMatrix();
        bgTreeRef.current!.setMatrixAt(idx, dummy.matrix);

        col.set('#6e8c54').lerp(new THREE.Color('#9ab868'), p.tint);
        bgTreeRef.current!.setColorAt(idx, col);
      });
      bgTrunkRef.current.instanceMatrix.needsUpdate = true;
      bgTreeRef.current.instanceMatrix.needsUpdate = true;
      if (bgTreeRef.current.instanceColor) {
        bgTreeRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (shrubInstRef.current) {
      shrubSpots.forEach((p, idx) => {
        const y = getWorldHeight(p.x, p.z);
        dummy.position.set(p.x, y + p.s * 0.42, p.z);
        dummy.scale.set(p.s * 1.48, p.s * 0.8, p.s * 1.3);
        dummy.rotation.set(0, idx * 0.9, 0);
        dummy.updateMatrix();
        shrubInstRef.current!.setMatrixAt(idx, dummy.matrix);

        col.set('#7a9a58').lerp(new THREE.Color('#b0ca72'), p.tint);
        shrubInstRef.current!.setColorAt(idx, col);
      });
      shrubInstRef.current.instanceMatrix.needsUpdate = true;
      if (shrubInstRef.current.instanceColor) {
        shrubInstRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [grassSpots, bgForestSpots, shrubSpots]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const speed = gentleMotion ? 0.35 : 0.92;
    grassMat.uniforms.uTime.value = clock.getElapsedTime() * (gentleMotion ? 0.4 : 1.0);
    rotorRefs.current.forEach((r, i) => {
      if (r) r.rotation.z -= dt * (speed + i * 0.11);
    });
  });

  const bridgeZ = 0.6;
  const bridgeX = getRiverCenterX(bridgeZ);

  const windRecord = MOCK_INFRASTRUCTURE[0];
  const solarRecord = MOCK_INFRASTRUCTURE[1];

  const turbines: Array<[number, number]> = [
    [-11.2, -9.8],
    [-6.6, -11.4],
    [10.2, -10.5],
  ];

  const solarY = getWorldHeight(-3.2, -8.2);

  return (
    <group>
      {/* Contoured PBR fBm Valley Terrain with Wet Riverbank & Gravel Paths */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          vertexColors
          map={grassPBR.map}
          normalMap={grassPBR.normalMap}
          bumpMap={grassPBR.bumpMap}
          bumpScale={0.16}
          roughnessMap={grassPBR.roughnessMap}
          roughness={0.95}
          metalness={0.01}
        />
      </mesh>

      {/* GPU Wind-Sway Instanced Grass Blades */}
      <instancedMesh
        ref={grassInstRef}
        args={[bladeGeo, grassMat, grassSpots.length]}
        frustumCulled={false}
      />

      {/* Stratified Floating Diorama Cross-Section Base (Topsoil / Clay / Bedrock) */}
      <mesh
        geometry={strataGeo}
        position={[0, -2.62, 0]}
        scale={[1.05, 1.0, 0.92]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial
          map={strataPBR.map}
          normalMap={strataPBR.normalMap}
          bumpMap={strataPBR.bumpMap}
          bumpScale={0.22}
          roughnessMap={strataPBR.roughnessMap}
          aoMap={strataPBR.aoMap}
          aoMapIntensity={0.6}
          roughness={0.94}
          metalness={0.02}
        />
      </mesh>

      {/* Sculpted Rocky Embankment Boulders & Shoreline Stones */}
      {[
        [-10.2, -6.2, 1.15],
        [-9.2, 5.4, 0.95],
        [11.4, -5.8, 1.25],
        [11.8, 2.8, 0.95],
        [0.4, -10.8, 1.35],
        [getRiverCenterX(-4) - 2.15, -4, 0.56],
        [getRiverCenterX(-4) + 2.25, -4.4, 0.44],
        [getRiverCenterX(4) + 2.2, 4, 0.54],
        [getRiverCenterX(4) - 2.1, 4.3, 0.42],
        [getRiverCenterX(8.5) - 2.2, 8.5, 0.58],
        [getRiverCenterX(-8.5) + 2.15, -8.5, 0.62],
      ].map(([rx, rz, rs], i) => (
        <mesh
          key={i}
          position={[rx, getWorldHeight(rx, rz) + rs * 0.14, rz]}
          rotation={[0.2 * i, 0.9 * i, 0.1]}
          scale={[rs * 1.42, rs * 0.68, rs * 1.12]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial
            map={rockPBR.map}
            normalMap={rockPBR.normalMap}
            roughnessMap={rockPBR.roughnessMap}
            roughness={0.93}
            color="#8a857c"
          />
        </mesh>
      ))}

      {/* Winding Stepping-Stone Garden Path */}
      {[-0.2, 0.42, 1.04, 1.66, 2.28].map((stepX, i) => {
        const px = stepX;
        const pz = 0.62 + Math.sin(i * 0.72) * 0.14;
        return (
          <mesh
            key={i}
            position={[px, getWorldHeight(px, pz) + 0.04, pz]}
            rotation={[-Math.PI / 2, 0, i * 0.4]}
            receiveShadow
          >
            <circleGeometry args={[0.37 - (i % 2) * 0.06, 12]} />
            <meshStandardMaterial
              map={rockPBR.map}
              roughness={0.95}
              color="#c8bfb0"
            />
          </mesh>
        );
      })}

      {/* High-Craft Weathered Timber Footbridge with Individual Planks & Riverbed Pilings */}
      <group position={[bridgeX, 0.24, bridgeZ]} rotation={[0, 0.08, 0]}>
        {/* Heavy riverbed-anchored vertical support pilings */}
        {[-1.55, 0, 1.55].map((px, pi) =>
          [-0.68, 0.68].map((pz, zi) => (
            <mesh key={`pile-${pi}-${zi}`} position={[px, -0.34, pz]} castShadow receiveShadow>
              <cylinderGeometry args={[0.1, 0.12, 1.24, 10]} />
              <meshStandardMaterial
                map={bridgeWoodPBR.map}
                normalMap={bridgeWoodPBR.normalMap}
                roughness={0.92}
                color="#5a3f28"
              />
            </mesh>
          ))
        )}
        {/* Longitudinal support stringer beams */}
        {[-0.64, 0.64].map((sz, si) => (
          <mesh key={`beam-${si}`} position={[0, 0.14, sz]} castShadow receiveShadow>
            <boxGeometry args={[4.9, 0.14, 0.14]} />
            <meshStandardMaterial
              map={bridgeWoodPBR.map}
              normalMap={bridgeWoodPBR.normalMap}
              roughness={0.9}
              color="#68452a"
            />
          </mesh>
        ))}
        {/* 14 Individual Weathered Timber Planks with Realistic Gaps & Subtle Height Jitter */}
        {Array.from({ length: 14 }).map((_, pi) => {
          const px = -2.28 + pi * 0.35;
          const archY = 0.26 + Math.cos(((pi - 6.5) / 7) * 1.1) * 0.08;
          const tilt = ((pi * 17) % 5 - 2) * 0.008;
          return (
            <mesh
              key={`plank-${pi}`}
              position={[px, archY, 0]}
              rotation={[tilt, 0, ((pi * 7) % 3 - 1) * 0.01]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.29, 0.08, 1.62]} />
              <meshStandardMaterial
                map={bridgeWoodPBR.map}
                normalMap={bridgeWoodPBR.normalMap}
                roughnessMap={bridgeWoodPBR.roughnessMap}
                aoMap={bridgeWoodPBR.aoMap}
                roughness={0.89}
                color={pi % 3 === 0 ? '#a67b52' : pi % 2 === 0 ? '#8e623d' : '#9b6e46'}
              />
            </mesh>
          );
        })}
        {/* Timber Handrails & Mortised Posts */}
        {[-0.72, 0.72].map((rz, idx) => (
          <group key={idx}>
            <mesh position={[0, 0.84, rz]} castShadow>
              <boxGeometry args={[4.9, 0.09, 0.1]} />
              <meshStandardMaterial
                map={bridgeWoodPBR.map}
                roughness={0.86}
                color="#674428"
              />
            </mesh>
            <mesh position={[0, 0.58, rz]} castShadow>
              <boxGeometry args={[4.85, 0.055, 0.06]} />
              <meshStandardMaterial
                map={bridgeWoodPBR.map}
                roughness={0.88}
                color="#714b2d"
              />
            </mesh>
            {[-2.25, -0.75, 0.75, 2.25].map((px, pi) => (
              <mesh key={pi} position={[px, 0.54, rz]} castShadow>
                <boxGeometry args={[0.11, 0.68, 0.11]} />
                <meshStandardMaterial
                  map={bridgeWoodPBR.map}
                  roughness={0.86}
                  color="#603e24"
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Decorative Non-Selectable Displaced Organic Background Forest & Shrubs */}
      <instancedMesh ref={bgTrunkRef} args={[undefined, undefined, bgForestSpots.length]} castShadow>
        <cylinderGeometry args={[0.38, 0.6, 1, 8]} />
        <meshStandardMaterial color="#583e2a" roughness={0.95} />
      </instancedMesh>
      <instancedMesh
        ref={bgTreeRef}
        args={[bgCanopyGeo, undefined, bgForestSpots.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial vertexColors roughness={0.88} metalness={0.01} />
      </instancedMesh>
      <instancedMesh
        ref={shrubInstRef}
        args={[shrubGeo, undefined, shrubSpots.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial vertexColors roughness={0.9} metalness={0.01} />
      </instancedMesh>

      {/* Clickable Satin-White Metallic Wind Turbines */}
      {turbines.map(([tx, tz], idx) => {
        const ty = getWorldHeight(tx, tz);
        return (
          <group
            key={idx}
            position={[tx, ty, tz]}
            onPointerDown={(e) => {
              e.stopPropagation();
              pointerClickGuard.recordDown(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              if (pointerClickGuard.isTrueClick(e.clientX, e.clientY)) {
                onSelectObject(
                  { kind: 'infrastructure', data: windRecord },
                  [tx, ty + 3.0, tz],
                  false
                );
              }
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredInfra('wind');
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredInfra(null);
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Concrete foundation plinth */}
            <mesh position={[0, 0.09, 0]} receiveShadow castShadow>
              <cylinderGeometry args={[0.42, 0.52, 0.18, 16]} />
              <meshStandardMaterial color="#c4c8cc" roughness={0.9} />
            </mesh>
            {/* Smooth tapered satin-white steel tower */}
            <mesh position={[0, 2.95, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.085, 0.23, 5.75, 18]} />
              <meshPhysicalMaterial
                color={hoveredInfra === 'wind' ? '#ebfffa' : '#f1f4f7'}
                roughness={0.28}
                metalness={0.28}
                clearcoat={0.35}
                clearcoatRoughness={0.25}
              />
            </mesh>
            {/* Rounded aerodynamic nacelle housing */}
            <mesh position={[0, 5.86, 0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.16, 0.44, 8, 16]} />
              <meshPhysicalMaterial
                color="#e8edf2"
                roughness={0.26}
                metalness={0.32}
                clearcoat={0.4}
              />
            </mesh>
            <group
              ref={(el) => {
                rotorRefs.current[idx] = el;
              }}
              position={[0, 5.86, 0.46]}
            >
              {/* Nose spinner cone */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.15, 0.34, 16]} />
                <meshPhysicalMaterial color="#0f766e" roughness={0.3} metalness={0.25} clearcoat={0.45} />
              </mesh>
              {/* Tapered airfoil blades */}
              {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, bi) => (
                <group key={bi} rotation={[0, 0, ang]}>
                  <mesh position={[0, 1.05, -0.02]} rotation={[0, 0.14, 0]} castShadow>
                    <boxGeometry args={[0.09, 2.02, 0.032]} />
                    <meshPhysicalMaterial
                      color="#f8fafc"
                      roughness={0.24}
                      metalness={0.18}
                      clearcoat={0.35}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        );
      })}

      {/* Clickable Clearcoated Community Solar Ground Array */}
      <group
        position={[-3.2, solarY, -8.2]}
        onPointerDown={(e) => {
          e.stopPropagation();
          pointerClickGuard.recordDown(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (pointerClickGuard.isTrueClick(e.clientX, e.clientY)) {
            onSelectObject(
              { kind: 'infrastructure', data: solarRecord },
              [-3.2, solarY + 0.8, -8.2],
              false
            );
          }
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredInfra('solar');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredInfra(null);
          document.body.style.cursor = 'auto';
        }}
      >
        {[-1.1, 0, 1.1].map((ox, i) => (
          <group key={i} position={[ox, 0, 0]}>
            <mesh position={[0, 0.36, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.06, 0.72, 10]} />
              <meshStandardMaterial color="#64748b" metalness={0.72} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.78, 0.05]} rotation={[0.45, 0, 0]} castShadow>
              <boxGeometry args={[0.96, 0.04, 0.76]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.806, 0.05]} rotation={[0.45, 0, 0]} castShadow>
              <boxGeometry args={[0.9, 0.02, 0.7]} />
              <meshPhysicalMaterial
                map={solarTex}
                metalness={0.55}
                roughness={0.14}
                clearcoat={0.85}
                clearcoatRoughness={0.1}
                reflectivity={0.95}
                emissive={hoveredInfra === 'solar' ? '#1d4ed8' : '#0d3c7a'}
                emissiveIntensity={hoveredInfra === 'solar' ? 0.32 : 0.08}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
