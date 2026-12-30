import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getRiverCenterX,
  type SelectedWorldObject,
  type WaterSegmentRecord,
  type WorldCategory,
} from '../data/ecoWorldData';
import { pointerClickGuard } from '../data/ecoWorldRegistry';
import { createWaterNormalTexture } from '../three/ecoWorldTextures';

const RIVER_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 p = position;
    float w1 = sin(p.x * 2.1 + uTime * 1.85);
    float w2 = cos(p.z * 1.45 - uTime * 2.2);
    p.y += (w1 + w2) * 0.022;
    vec3 n = normalize(vec3(-cos(p.x * 2.1 + uTime * 1.85) * 0.09, 1.0, sin(p.z * 1.45 - uTime * 2.2) * 0.08));
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    vNormalDir = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const RIVER_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  uniform float uTime;
  uniform sampler2D uNormalMap;
  uniform vec3 uShallowColor;
  uniform vec3 uDeepColor;
  uniform vec3 uSkyColor;
  uniform vec3 uSunColor;
  uniform float uBridgeZ;
  uniform float uOpacity;
  uniform float uDim;

  void main() {
    // Dual scrolling tangent-space normal maps moving downstream at contrasting speeds & angles
    vec2 uvA = vec2(vWorldPos.x * 0.24 + uTime * 0.028, vWorldPos.z * 0.24 - uTime * 0.095);
    vec2 uvB = vec2(vWorldPos.x * 0.36 - uTime * 0.024, vWorldPos.z * 0.36 - uTime * 0.13);
    vec3 nA = texture2D(uNormalMap, uvA).rgb * 2.0 - 1.0;
    vec3 nB = texture2D(uNormalMap, uvB).rgb * 2.0 - 1.0;
    vec3 rippleN = normalize(vec3((nA.x + nB.x) * 0.52, 1.0, (nA.y + nB.y) * 0.52));
    vec3 normal = normalize(mix(vNormalDir, rippleN, 0.72));

    // Depth-based color absorption: clear turquoise shallows -> deeper blue channel center
    float distEdge = min(vUv.x, 1.0 - vUv.x);
    float depthT = smoothstep(0.0, 0.42, distEdge);
    vec3 waterCol = mix(uShallowColor, uDeepColor, depthT);

    // Physical Fresnel sky reflection (reflects azure sky & warm horizon + soft canopy tint)
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float ndv = max(dot(viewDir, normal), 0.0);
    float fresnel = pow(1.0 - ndv, 3.2);
    vec3 reflDir = reflect(-viewDir, normal);
    vec3 envRefl = mix(vec3(0.32, 0.48, 0.35), uSkyColor, smoothstep(-0.08, 0.55, reflDir.y));
    waterCol = mix(waterCol, envRefl, clamp(fresnel * 0.78, 0.04, 0.78));

    // Shoreline foam & gentle ripple wake
    float rippleMag = clamp(length(nA.xy + nB.xy) * 0.5, 0.0, 1.0);
    float shoreFoam = (1.0 - smoothstep(0.01, 0.17, distEdge)) * (0.48 + 0.52 * rippleMag);

    // Subtle foam wake around the wooden bridge pilings (at uBridgeZ = 0.6)
    float dzBridge = abs(vWorldPos.z - uBridgeZ);
    float bridgeWake = exp(-dzBridge * 2.8) * (0.28 + 0.35 * sin(vWorldPos.z * 9.0 - uTime * 4.0) * 0.5 + 0.2);
    float rockWake =
      exp(-length(vWorldPos.xz - vec2(1.4, -4.0)) * 2.0) * 0.45 +
      exp(-length(vWorldPos.xz - vec2(2.6, 4.0)) * 2.0) * 0.45;

    float foam = clamp(shoreFoam * 0.72 + bridgeWake * 0.36 + rockWake * 0.42, 0.0, 0.85);
    waterCol = mix(waterCol, vec3(0.95, 0.99, 1.0), foam);

    // Crisp golden-hour sun specular sparkle (feeds subtle post-processing Bloom)
    vec3 sunDir = normalize(vec3(14.0, 15.5, 11.5));
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 84.0) * 1.35;
    waterCol += uSunColor * spec;

    // Gentle dim when filtered out
    waterCol = mix(vec3(0.75, 0.82, 0.80), waterCol, uDim);

    // Transparent shallow edges blending cleanly over wet riverbed earth
    float alpha = uOpacity * mix(0.58, 0.96, depthT) * mix(0.42, 1.0, uDim);
    gl_FragColor = vec4(waterCol, alpha);
  }
`;

const WATERFALL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const WATERFALL_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    float streak1 = sin(vUv.x * 26.0) * 0.5 + 0.5;
    float flow = sin(vUv.y * 18.0 + uTime * 5.2 + streak1 * 2.0) * 0.5 + 0.5;
    float mist = smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    vec3 col = mix(vec3(0.32, 0.72, 0.92), vec3(0.96, 0.99, 1.0), flow * 0.68 + (1.0 - mist) * 0.55);
    gl_FragColor = vec4(col, 0.78);
  }
`;

function colorForRestoration(pct: number): { shallow: string; deep: string } {
  const t = Math.max(0, Math.min(1, pct / 100));
  const shallow = new THREE.Color('#8c8862').lerp(new THREE.Color('#5ad3f5'), t);
  const deep = new THREE.Color('#5f5d42').lerp(new THREE.Color('#0c82b8'), t);
  return { shallow: `#${shallow.getHexString()}`, deep: `#${deep.getHexString()}` };
}

function buildSegmentGeometry(zStart: number, zEnd: number): THREE.BufferGeometry {
  const segsZ = 24;
  const segsX = 6;
  const halfWidth = 2.05;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= segsZ; iz++) {
    const v = iz / segsZ;
    const z = THREE.MathUtils.lerp(zStart, zEnd, v);
    const cx = getRiverCenterX(z);
    for (let ix = 0; ix <= segsX; ix++) {
      const u = ix / segsX;
      const x = cx + (u - 0.5) * halfWidth * 2;
      positions.push(x, -0.32, z);
      uvs.push(u, v);
    }
  }

  for (let iz = 0; iz < segsZ; iz++) {
    for (let ix = 0; ix < segsX; ix++) {
      const a = iz * (segsX + 1) + ix;
      const b = a + 1;
      const c = a + (segsX + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface EcoWorldRiverProps {
  segments: WaterSegmentRecord[];
  activeCategory: WorldCategory;
  selectedId: string | null;
  onSelect: (
    obj: SelectedWorldObject,
    focusPos: [number, number, number],
    zoomClose?: boolean
  ) => void;
  gentleMotion: boolean;
}

/**
 * 3 independently restored & clickable flowing river segments:
 * - Custom GLSL flowing water shader with Fresnel sky reflection, dual-scroll ripples & shoreline foam.
 * - Cascading north waterfall inflow animated smoothly.
 * - Uses pointerClickGuard so orbit dragging never triggers accidental clicks.
 * - Restored segments spawn reeds, lily pads & animated swimming fish.
 * - Polluted downstream segment shows subtle floating debris hints.
 */
export default function EcoWorldRiver({
  segments,
  activeCategory,
  selectedId,
  onSelect,
  gentleMotion,
}: EcoWorldRiverProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const fishRefs = useRef<Array<THREE.Group | null>>([]);
  const matRefs = useRef<Array<THREE.ShaderMaterial | null>>([]);
  const waterfallMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const dimFactor = activeCategory === 'all' || activeCategory === 'water' ? 1.0 : 0.35;

  const waterNormalTex = useMemo(() => createWaterNormalTexture(), []);

  const builtSegments = useMemo(() => {
    const zMin = -15.5;
    const zMax = 15.5;
    return segments.map((seg) => {
      const zs = THREE.MathUtils.lerp(zMin, zMax, seg.curveRange[0]);
      const ze = THREE.MathUtils.lerp(zMin, zMax, seg.curveRange[1]);
      const cols = colorForRestoration(seg.restorationPct);
      const mat = new THREE.ShaderMaterial({
        vertexShader: RIVER_VERT,
        fragmentShader: RIVER_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uNormalMap: { value: waterNormalTex },
          uShallowColor: { value: new THREE.Color(cols.shallow) },
          uDeepColor: { value: new THREE.Color(cols.deep) },
          uSkyColor: { value: new THREE.Color('#c2e5fa') },
          uSunColor: { value: new THREE.Color('#ffefc4') },
          uBridgeZ: { value: 0.6 },
          uOpacity: { value: 0.94 },
          uDim: { value: 1.0 },
        },
      });
      return { seg, geo: buildSegmentGeometry(zs, ze), mat };
    });
  }, [segments, waterNormalTex]);

  const waterfallMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WATERFALL_VERT,
        fragmentShader: WATERFALL_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 } },
      }),
    []
  );

  useEffect(() => {
    return () => {
      builtSegments.forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
      waterfallMat.dispose();
      waterNormalTex.dispose();
    };
  }, [builtSegments, waterfallMat, waterNormalTex]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speed = gentleMotion ? 0.35 : 1;

    builtSegments.forEach(({ seg }, i) => {
      const m = matRefs.current[i];
      if (!m) return;
      m.uniforms.uTime.value = t * speed;
      const highlight = selectedId === seg.id || hoveredId === seg.id ? 1.0 : dimFactor;
      m.uniforms.uDim.value = THREE.MathUtils.lerp(m.uniforms.uDim.value, highlight, 0.12);
    });

    if (waterfallMatRef.current) {
      waterfallMatRef.current.uniforms.uTime.value = t * speed;
    }

    // Animate small swimming fish in restored north section
    fishRefs.current.forEach((f, idx) => {
      if (!f) return;
      const z = -9.5 + Math.sin(t * 0.65 * speed + idx * 1.9) * 2.2;
      const x = getRiverCenterX(z) + Math.cos(t * 1.1 * speed + idx * 1.7) * 0.85;
      f.position.set(x, -0.22, z);
      f.rotation.y = Math.cos(t * 0.65 * speed + idx * 1.9) * 0.8;
    });
  });

  const northX = getRiverCenterX(-15.5);

  return (
    <group>
      {/* Animated Cascading Waterfall Outflow / Inflow */}
      <mesh position={[northX, -1.5, -15.45]} rotation={[0.14, 0, 0]}>
        <planeGeometry args={[3.5, 2.5]} />
        <primitive
          object={waterfallMat}
          ref={(el: THREE.ShaderMaterial | null) => {
            waterfallMatRef.current = el;
          }}
        />
      </mesh>
      {/* Soft foam mist cushion at waterfall lip */}
      <mesh position={[northX, -0.26, -15.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.45, 20]} />
        <meshBasicMaterial color="#eefaff" transparent opacity={0.45} />
      </mesh>

      {builtSegments.map(({ seg, geo, mat }, idx) => {
        const isSelected = selectedId === seg.id;
        const isHovered = hoveredId === seg.id;
        return (
          <group key={seg.id}>
            <mesh
              geometry={geo}
              onPointerDown={(e) => {
                e.stopPropagation();
                pointerClickGuard.recordDown(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                if (pointerClickGuard.isTrueClick(e.clientX, e.clientY)) {
                  onSelect({ kind: 'water', data: seg }, seg.worldCenter, false);
                }
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                onSelect({ kind: 'water', data: seg }, seg.worldCenter, true);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId(seg.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredId((h) => (h === seg.id ? null : h));
                document.body.style.cursor = 'auto';
              }}
            >
              <primitive
                object={mat}
                ref={(el: THREE.ShaderMaterial | null) => {
                  matRefs.current[idx] = el;
                }}
              />
            </mesh>

            {/* Subtle hover/selection ring */}
            {(isSelected || isHovered) && (
              <mesh
                position={[seg.worldCenter[0], -0.24, seg.worldCenter[2]]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <ringGeometry args={[1.35, 1.56, 32]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.9} />
              </mesh>
            )}

            {/* Aquatic plants / lily pads unlocked on restored segments (>= 45%) */}
            {seg.restorationPct >= 45 &&
              [-1.1, 0.8, 1.35].map((ox, li) => {
                const lz = seg.worldCenter[2] + (li - 1) * 1.7;
                const lx = getRiverCenterX(lz) + ox;
                return (
                  <group key={li} position={[lx, -0.29, lz]}>
                    <mesh rotation={[-Math.PI / 2, 0, li]}>
                      <circleGeometry args={[0.28, 12]} />
                      <meshStandardMaterial color="#3d9c48" roughness={0.85} />
                    </mesh>
                    {seg.restorationPct >= 70 && li === 1 && (
                      <mesh position={[0, 0.06, 0]}>
                        <sphereGeometry args={[0.09, 8, 8]} />
                        <meshStandardMaterial color="#f9a8d4" emissive="#f472b6" emissiveIntensity={0.2} />
                      </mesh>
                    )}
                  </group>
                );
              })}

            {/* Reeds on shoreline for healthy north segment */}
            {seg.restorationPct >= 70 &&
              [-1.95, 1.95].map((side, si) =>
                [0, 0.7, -0.8].map((dz, ri) => {
                  const rz = seg.worldCenter[2] + dz;
                  const rx = getRiverCenterX(rz) + side;
                  return (
                    <mesh key={`${si}-${ri}`} position={[rx, 0.06, rz]} castShadow>
                      <cylinderGeometry args={[0.025, 0.04, 0.78, 6]} />
                      <meshStandardMaterial color="#5ea442" roughness={0.85} />
                    </mesh>
                  );
                })
              )}

            {/* Floating debris hints strictly on polluted downstream segment (< 35%) */}
            {seg.restorationPct < 35 &&
              [-0.8, 0.5, 0.1, -0.35].map((ox, di) => {
                const dz = seg.worldCenter[2] + (di - 1.5) * 1.4;
                const dx = getRiverCenterX(dz) + ox;
                return (
                  <mesh key={di} position={[dx, -0.26, dz]} rotation={[0.4, di, 0.2]}>
                    <boxGeometry args={[0.22, 0.08, 0.14]} />
                    <meshStandardMaterial color={di % 2 === 0 ? '#e5e7eb' : '#d6c8a8'} roughness={0.7} />
                  </mesh>
                );
              })}
          </group>
        );
      })}

      {/* Animated Swimming Fish in the restored North Segment */}
      {[0, 1, 2].map((idx) => (
        <group
          key={idx}
          ref={(el) => {
            fishRefs.current[idx] = el;
          }}
        >
          <mesh scale={[0.16, 0.08, 0.34]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial color={idx === 1 ? '#fb923c' : '#f97316'} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
