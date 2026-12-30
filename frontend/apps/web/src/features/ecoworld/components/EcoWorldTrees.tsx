import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createBarkPBRTextures } from '../../landing/three/proceduralTextures';
import { createOrganicCanopyGeometry } from '../three/ecoWorldTextures';
import {
  getWorldHeight,
  type ComputedTreeWorldState,
  type SelectedWorldObject,
  type WorldCategory,
} from '../data/ecoWorldData';
import { pointerClickGuard } from '../data/ecoWorldRegistry';

/** Realistic muted organic foliage palettes per species (warm olive sunlit tips -> deep emerald undersides). */
const SPECIES_PALETTES: Record<
  ComputedTreeWorldState['species'],
  { dark: string; mid: string; light: string }
> = {
  Neem: { dark: '#234e2a', mid: '#3f7637', light: '#7fa145' },
  Peepal: { dark: '#285828', mid: '#478439', light: '#8eb14b' },
  Jamun: { dark: '#1c442b', mid: '#2f683a', light: '#639347' },
  Arjun: { dark: '#26502d', mid: '#45763f', light: '#7fa251' },
  Mango: { dark: '#214a25', mid: '#3b6d33', light: '#7b9f42' },
  Banyan: { dark: '#1b4223', mid: '#2e6231', light: '#658f3f' },
};

/** Displaced multi-lobed organic foliage cluster with vertex colors & warm backlit subsurface hint. */
function CanopyCluster({
  geometry,
  position,
  scale,
  rotationY = 0,
  color,
  dimOpacity,
  isFilteredOut,
}: {
  geometry: THREE.BufferGeometry;
  position: [number, number, number];
  scale: [number, number, number];
  rotationY?: number;
  color: string;
  dimOpacity: number;
  isFilteredOut: boolean;
}) {
  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        vertexColors
        color={color}
        roughness={0.88}
        metalness={0.01}
        emissive="#2f4f20"
        emissiveIntensity={0.08}
        transparent={isFilteredOut}
        opacity={dimOpacity}
      />
    </mesh>
  );
}

/** Tapered multi-branch trunk & angled primary limbs. */
function BranchStructure({
  barkPBR,
  trunkHeight,
  trunkTop,
  trunkBottom,
  branchCount,
  branchSpread,
  dimOpacity,
  isFilteredOut,
}: {
  barkPBR: ReturnType<typeof createBarkPBRTextures>;
  trunkHeight: number;
  trunkTop: number;
  trunkBottom: number;
  branchCount: number;
  branchSpread: number;
  dimOpacity: number;
  isFilteredOut: boolean;
}) {
  return (
    <group>
      {/* Root flare base */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[trunkBottom * 0.9, trunkBottom * 1.45, 0.3, 10]} />
        <meshStandardMaterial
          map={barkPBR.map}
          normalMap={barkPBR.normalMap}
          roughnessMap={barkPBR.roughnessMap}
          roughness={0.95}
          transparent={isFilteredOut}
          opacity={dimOpacity}
        />
      </mesh>
      {/* Primary tapered trunk */}
      <mesh position={[0, trunkHeight * 0.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[trunkTop, trunkBottom, trunkHeight, 12]} />
        <meshStandardMaterial
          map={barkPBR.map}
          normalMap={barkPBR.normalMap}
          roughnessMap={barkPBR.roughnessMap}
          roughness={0.94}
          transparent={isFilteredOut}
          opacity={dimOpacity}
        />
      </mesh>
      {/* Forked angled limbs */}
      {Array.from({ length: branchCount }).map((_, bi) => {
        const ang = (bi / branchCount) * Math.PI * 2 + 0.4;
        const len = branchSpread;
        return (
          <group
            key={bi}
            position={[0, trunkHeight * (0.68 + (bi % 2) * 0.12), 0]}
            rotation={[0, ang, 0]}
          >
            <mesh position={[len * 0.34, len * 0.32, 0]} rotation={[0, 0, -0.78]} castShadow>
              <cylinderGeometry args={[trunkTop * 0.42, trunkTop * 0.72, len, 8]} />
              <meshStandardMaterial
                map={barkPBR.map}
                normalMap={barkPBR.normalMap}
                roughness={0.94}
                transparent={isFilteredOut}
                opacity={dimOpacity}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

interface EcoWorldTreesProps {
  trees: ComputedTreeWorldState[];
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
 * Interactive multi-branch organic tree system with:
 * - Invisible enlarged raycast hitboxes around EVERY user-planted tree (even tiny seeds!)
 * - Drag-threshold click detection (prevents misfires when rotating camera!)
 * - Double-click close-up camera focus
 * - Distinct silhouettes for all 6 verified growth stages + pending preview marker
 */
export default function EcoWorldTrees({
  trees,
  activeCategory,
  selectedId,
  onSelect,
  gentleMotion,
}: EcoWorldTreesProps) {
  const barkPBR = useMemo(() => createBarkPBRTextures(), []);
  // 3 distinct displaced organic foliage geometries (shared + disposed cleanly on unmount)
  const canopyGeos = useMemo(
    () => [
      createOrganicCanopyGeometry(2, 1.4, '#8cb04d', '#49823a', '#1f4d27'),
      createOrganicCanopyGeometry(2, 4.7, '#82a749', '#3f7836', '#1c4724'),
      createOrganicCanopyGeometry(2, 8.9, '#94b354', '#50893e', '#23522a'),
    ],
    []
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const treeRefs = useRef<Array<THREE.Group | null>>([]);
  const bubbleRefs = useRef<Array<THREE.Mesh | null>>([]);

  useEffect(() => {
    return () => {
      barkPBR.dispose();
      canopyGeos.forEach((g) => g.dispose());
    };
  }, [barkPBR, canopyGeos]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const swayAmp = gentleMotion ? 0.008 : 0.024;
    treeRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      grp.rotation.z = Math.sin(t * 1.1 + idx * 1.35) * swayAmp;
      grp.rotation.x = Math.cos(t * 0.85 + idx * 0.9) * swayAmp * 0.45;
    });
    bubbleRefs.current.forEach((b, idx) => {
      if (!b) return;
      const s = 1 + Math.sin(t * 2.1 + idx) * 0.045;
      b.scale.set(s, s, s);
    });
  });

  const isFilteredOut = activeCategory !== 'all' && activeCategory !== 'trees';

  return (
    <group name="user-planted-trees">
      {trees.map((tree, idx) => {
        const [tx, , tz] = tree.worldPos;
        const ty = getWorldHeight(tx, tz);
        const pal = SPECIES_PALETTES[tree.species];
        const isSelected = selectedId === tree.id;
        const isHovered = hoveredId === tree.id;
        const dimOpacity = isFilteredOut && !isSelected ? 0.32 : 1.0;

        // Generous raycast hitbox dimensions per stage so EVERY tree is effortless to click
        const hitRadius =
          tree.stage === 'mature'
            ? 1.95
            : tree.stage === 'expanding'
              ? 1.55
              : tree.stage === 'established'
                ? 1.25
                : 0.95;
        const hitHeight =
          tree.stage === 'mature'
            ? 5.0
            : tree.stage === 'expanding'
              ? 4.1
              : tree.stage === 'established'
                ? 3.2
                : tree.stage === 'sapling'
                  ? 2.1
                  : 1.4;

        const focusY = ty + hitHeight * 0.42;

        return (
          <group key={tree.id} position={[tx, ty, tz]} name={tree.id}>
            {/* Dedicated Invisible Raycast Hitbox — guaranteed reliable click/hover from any angle */}
            <mesh
              position={[0, hitHeight * 0.5, 0]}
              onPointerDown={(e) => {
                e.stopPropagation();
                pointerClickGuard.recordDown(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                if (pointerClickGuard.isTrueClick(e.clientX, e.clientY)) {
                  onSelect({ kind: 'tree', data: tree }, [tx, focusY, tz], false);
                }
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                onSelect({ kind: 'tree', data: tree }, [tx, focusY, tz], true);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId(tree.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredId((h) => (h === tree.id ? null : h));
                document.body.style.cursor = 'auto';
              }}
            >
              <cylinderGeometry args={[hitRadius, hitRadius * 0.9, hitHeight, 10]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Selection / hover ground ring (emerald + gold accent when selected) */}
            {(isSelected || isHovered) && (
              <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[hitRadius * 0.62, hitRadius * 0.82, 32]} />
                <meshBasicMaterial
                  color={
                    tree.stage === 'pending'
                      ? '#38bdf8'
                      : isSelected
                        ? '#f59e0b'
                        : '#22c55e'
                  }
                  transparent
                  opacity={0.92}
                />
              </mesh>
            )}

            {/* Milestone / Needs-Verification ring for young saplings */}
            {tree.stage === 'sapling' && (
              <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.56, 0.66, 26]} />
                <meshBasicMaterial
                  color={tree.needsMaintenanceForMilestone ? '#f59e0b' : '#4ade80'}
                  transparent
                  opacity={0.72}
                />
              </mesh>
            )}

            {/* Visual Organic Tree Group (raycasting disabled on child meshes so hitbox handles cleanly) */}
            <group
              ref={(el) => {
                treeRefs.current[idx] = el;
              }}
              scale={isHovered ? 1.05 : 1.0}
              rotation={[0, idx * 1.15, 0]}
            >
              {/* PENDING: Unverified temporary preview marker */}
              {tree.stage === 'pending' && (
                <group>
                  <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.45, 0.56, 22]} />
                    <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
                  </mesh>
                  <mesh position={[0, 0.44, 0]}>
                    <cylinderGeometry args={[0.04, 0.055, 0.68, 8]} />
                    <meshStandardMaterial color="#38bdf8" transparent opacity={0.48} />
                  </mesh>
                  <mesh position={[0, 0.9, 0]}>
                    <octahedronGeometry args={[0.28, 0]} />
                    <meshStandardMaterial
                      color="#7dd3fc"
                      emissive="#0284c7"
                      emissiveIntensity={0.35}
                      transparent
                      opacity={0.55}
                    />
                  </mesh>
                </group>
              )}

              {/* STAGE 1: Seed (0–30d) inside glowing glass growth bubble */}
              {tree.stage === 'seed' && (
                <group>
                  <mesh position={[0, 0.06, 0]} receiveShadow>
                    <cylinderGeometry args={[0.38, 0.48, 0.12, 16]} />
                    <meshStandardMaterial color="#6e4f35" roughness={0.95} />
                  </mesh>
                  <mesh position={[0, 0.28, 0]} scale={[0.16, 0.2, 0.13]}>
                    <sphereGeometry args={[1, 12, 10]} />
                    <meshStandardMaterial
                      color="#589b49"
                      emissive="#22c55e"
                      emissiveIntensity={0.28}
                      roughness={0.55}
                    />
                  </mesh>
                  <mesh
                    ref={(el) => {
                      bubbleRefs.current[idx] = el;
                    }}
                    position={[0, 0.42, 0]}
                  >
                    <sphereGeometry args={[0.46, 22, 18]} />
                    <meshPhysicalMaterial
                      color="#e3ffef"
                      transparent
                      opacity={0.32 * dimOpacity}
                      roughness={0.08}
                      metalness={0.05}
                      emissive="#6ee7b7"
                      emissiveIntensity={0.2}
                    />
                  </mesh>
                </group>
              )}

              {/* STAGE 2: Small Sprout (1–6 mo) */}
              {tree.stage === 'sprout' && (
                <group>
                  <mesh position={[0, 0.06, 0]} receiveShadow>
                    <cylinderGeometry args={[0.35, 0.44, 0.12, 14]} />
                    <meshStandardMaterial color="#6e4f35" roughness={0.95} />
                  </mesh>
                  <mesh position={[0, 0.36, 0]} castShadow>
                    <cylinderGeometry args={[0.035, 0.055, 0.64, 8]} />
                    <meshStandardMaterial color="#4e8c3a" roughness={0.85} />
                  </mesh>
                  <mesh position={[-0.2, 0.62, 0]} rotation={[0, 0.2, 0.65]} scale={[1.7, 0.38, 0.88]}>
                    <sphereGeometry args={[0.14, 10, 8]} />
                    <meshStandardMaterial color={pal.light} roughness={0.78} transparent={isFilteredOut} opacity={dimOpacity} />
                  </mesh>
                  <mesh position={[0.2, 0.66, 0]} rotation={[0, -0.2, -0.65]} scale={[1.7, 0.38, 0.88]}>
                    <sphereGeometry args={[0.14, 10, 8]} />
                    <meshStandardMaterial color={pal.mid} roughness={0.78} transparent={isFilteredOut} opacity={dimOpacity} />
                  </mesh>
                </group>
              )}

              {/* STAGE 3: Young Sapling (6–12 mo or held for verification) */}
              {tree.stage === 'sapling' && (
                <group>
                  <mesh position={[0.19, 0.5, 0.05]} rotation={[0, 0, -0.05]}>
                    <cylinderGeometry args={[0.025, 0.03, 1.0, 6]} />
                    <meshStandardMaterial color="#916b46" roughness={0.92} />
                  </mesh>
                  <BranchStructure
                    barkPBR={barkPBR}
                    trunkHeight={1.25}
                    trunkTop={0.055}
                    trunkBottom={0.095}
                    branchCount={3}
                    branchSpread={0.55}
                    dimOpacity={dimOpacity}
                    isFilteredOut={isFilteredOut}
                  />
                  <CanopyCluster geometry={canopyGeos[0]} position={[0, 1.48, 0]} scale={[0.54, 0.46, 0.52]} rotationY={idx * 0.7} color={pal.mid} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[1]} position={[0.3, 1.32, 0.16]} scale={[0.4, 0.34, 0.36]} rotationY={idx * 1.4} color={pal.light} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[2]} position={[-0.28, 1.28, -0.14]} scale={[0.38, 0.32, 0.36]} rotationY={idx * 2.1} color={pal.dark} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                </group>
              )}

              {/* STAGE 4: Established Small Tree (365d+ verified) */}
              {tree.stage === 'established' && (
                <group>
                  <BranchStructure
                    barkPBR={barkPBR}
                    trunkHeight={1.95}
                    trunkTop={0.11}
                    trunkBottom={0.21}
                    branchCount={4}
                    branchSpread={0.92}
                    dimOpacity={dimOpacity}
                    isFilteredOut={isFilteredOut}
                  />
                  <CanopyCluster geometry={canopyGeos[0]} position={[0, 2.38, 0]} scale={[0.96, 0.72, 0.92]} rotationY={idx * 0.5} color={pal.mid} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[1]} position={[0.58, 2.04, 0.3]} scale={[0.68, 0.52, 0.64]} rotationY={idx * 1.2} color={pal.light} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[2]} position={[-0.55, 2.08, -0.22]} scale={[0.66, 0.5, 0.62]} rotationY={idx * 1.9} color={pal.dark} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[1]} position={[0.08, 2.68, -0.18]} scale={[0.56, 0.44, 0.54]} rotationY={idx * 2.7} color={pal.light} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                </group>
              )}

              {/* STAGE 5: Expanding Tree (2–5 years verified — Mango) */}
              {tree.stage === 'expanding' && (
                <group>
                  <BranchStructure
                    barkPBR={barkPBR}
                    trunkHeight={2.6}
                    trunkTop={0.16}
                    trunkBottom={0.31}
                    branchCount={5}
                    branchSpread={1.25}
                    dimOpacity={dimOpacity}
                    isFilteredOut={isFilteredOut}
                  />
                  <CanopyCluster geometry={canopyGeos[0]} position={[0, 3.05, 0]} scale={[1.3, 0.86, 1.22]} rotationY={idx * 0.6} color={pal.mid} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[1]} position={[-0.86, 2.62, 0.42]} scale={[0.92, 0.64, 0.88]} rotationY={idx * 1.1} color={pal.dark} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[2]} position={[0.88, 2.66, -0.34]} scale={[0.9, 0.62, 0.84]} rotationY={idx * 1.8} color={pal.light} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[0]} position={[0.18, 3.48, 0.25]} scale={[0.8, 0.56, 0.76]} rotationY={idx * 2.4} color={pal.light} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[2]} position={[-0.25, 2.95, -0.82]} scale={[0.76, 0.54, 0.74]} rotationY={idx * 3.1} color={pal.dark} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                </group>
              )}

              {/* STAGE 6: Mature Legacy Tree (5+ years verified — Banyan with aerial prop roots) */}
              {tree.stage === 'mature' && (
                <group>
                  <BranchStructure
                    barkPBR={barkPBR}
                    trunkHeight={3.25}
                    trunkTop={0.28}
                    trunkBottom={0.5}
                    branchCount={6}
                    branchSpread={1.68}
                    dimOpacity={dimOpacity}
                    isFilteredOut={isFilteredOut}
                  />
                  {/* Aerial Banyan prop roots */}
                  {[-1.12, 1.05, -0.58, 0.62, 0.08].map((rx, ri) => (
                    <mesh
                      key={ri}
                      position={[rx, 1.15, (ri % 2 === 0 ? 1 : -1) * 0.62]}
                      castShadow
                    >
                      <cylinderGeometry args={[0.04, 0.065, 2.35, 8]} />
                      <meshStandardMaterial
                        map={barkPBR.map}
                        normalMap={barkPBR.normalMap}
                        roughness={0.95}
                      />
                    </mesh>
                  ))}
                  <CanopyCluster geometry={canopyGeos[0]} position={[0, 3.74, 0]} scale={[1.7, 1.0, 1.62]} rotationY={0.3} color={pal.mid} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[1]} position={[-1.25, 3.16, 0.52]} scale={[1.22, 0.78, 1.14]} rotationY={1.1} color={pal.dark} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[2]} position={[1.28, 3.2, -0.44]} scale={[1.26, 0.8, 1.14]} rotationY={2.0} color={pal.light} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[1]} position={[0.12, 4.38, 0.2]} scale={[1.14, 0.72, 1.06]} rotationY={2.8} color={pal.light} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[0]} position={[-0.48, 3.65, -1.16]} scale={[1.1, 0.7, 1.02]} rotationY={3.6} color={pal.dark} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                  <CanopyCluster geometry={canopyGeos[2]} position={[0.72, 3.55, 1.08]} scale={[0.92, 0.62, 0.88]} rotationY={4.2} color={pal.light} dimOpacity={dimOpacity} isFilteredOut={isFilteredOut} />
                </group>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
}
