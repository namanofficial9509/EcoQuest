import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getWorldHeight,
  type AwarenessPavilionRecord,
  type RecyclingHubRecord,
  type SelectedWorldObject,
  type WorldCategory,
} from '../data/ecoWorldData';
import { pointerClickGuard } from '../data/ecoWorldRegistry';
import { createWoodPlankPBRTextures } from '../three/ecoWorldTextures';

interface EcoWorldHubsProps {
  recyclingHub: RecyclingHubRecord;
  awarenessPavilion: AwarenessPavilionRecord;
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
 * Clickable Circular-Economy Recycling Hub & Environmental Knowledge Pavilion.
 */
export default function EcoWorldHubs({
  recyclingHub,
  awarenessPavilion,
  activeCategory,
  selectedId,
  onSelect,
  gentleMotion,
}: EcoWorldHubsProps) {
  const [hovered, setHovered] = useState<'recycling' | 'awareness' | null>(null);
  const sculptureRef = useRef<THREE.Group>(null);
  const woodPBR = useMemo(() => createWoodPlankPBRTextures(2, 1), []);

  useEffect(() => () => woodPBR.dispose(), [woodPBR]);

  useFrame((_, rawDelta) => {
    if (sculptureRef.current) {
      sculptureRef.current.rotation.y += Math.min(rawDelta, 0.05) * (gentleMotion ? 0.3 : 0.75);
    }
  });

  const [rx, , rz] = recyclingHub.worldPos;
  const ry = getWorldHeight(rx, rz);

  const [ax, , az] = awarenessPavilion.worldPos;
  const ay = getWorldHeight(ax, az);

  const recActive = activeCategory === 'all' || activeCategory === 'recycling';
  const aweActive = activeCategory === 'all' || activeCategory === 'awareness';

  return (
    <group>
      {/* 1. RECYCLING & CIRCULAR-ECONOMY HUB */}
      <group
        position={[rx, ry, rz]}
        scale={hovered === 'recycling' ? 1.04 : 1.0}
        onPointerDown={(e) => {
          e.stopPropagation();
          pointerClickGuard.recordDown(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (pointerClickGuard.isTrueClick(e.clientX, e.clientY)) {
            onSelect({ kind: 'recycling', data: recyclingHub }, [rx, ry + 1.0, rz], false);
          }
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onSelect({ kind: 'recycling', data: recyclingHub }, [rx, ry + 1.0, rz], true);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered('recycling');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered((h) => (h === 'recycling' ? null : h));
          document.body.style.cursor = 'auto';
        }}
      >
        {(selectedId === recyclingHub.id || hovered === 'recycling') && (
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.55, 2.82, 36]} />
            <meshBasicMaterial color="#2563eb" transparent opacity={0.85} />
          </mesh>
        )}

        {/* Concrete base deck */}
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
          <boxGeometry args={[4.1, 0.2, 3.3]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.88} transparent={!recActive} opacity={recActive ? 1 : 0.4} />
        </mesh>

        {/* Sorting Station Structure */}
        <mesh position={[-0.6, 0.95, -0.45]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 1.5, 1.65]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.7} transparent={!recActive} opacity={recActive ? 1 : 0.4} />
        </mesh>
        {/* Slanted green awning roof */}
        <mesh position={[-0.6, 1.85, -0.35]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[2.65, 0.18, 2.05]} />
          <meshStandardMaterial color="#15803d" roughness={0.65} />
        </mesh>

        {/* Color-Coded Green, Blue & Yellow Sorting Bins */}
        {[
          [-1.25, '#16a34a'], // Organic / Green
          [-0.55, '#2563eb'], // Plastic / Blue
          [0.15, '#eab308'],  // Paper / Yellow
        ].map(([bx, col], bi) => (
          <group key={bi} position={[bx as number, 0.56, 0.92]}>
            <mesh castShadow>
              <boxGeometry args={[0.52, 0.72, 0.46]} />
              <meshStandardMaterial color={col as string} roughness={0.45} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0.39, 0]}>
              <boxGeometry args={[0.56, 0.08, 0.5]} />
              <meshStandardMaterial color="#1e293b" roughness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Spinning Circular-Economy Sculpture */}
        <group position={[1.35, 1.15, 0.45]} ref={sculptureRef}>
          <mesh castShadow>
            <torusGeometry args={[0.56, 0.1, 12, 28]} />
            <meshStandardMaterial color="#16a34a" emissive="#15803d" emissiveIntensity={0.22} roughness={0.35} metalness={0.3} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.32, 0.07, 10, 20]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.3} metalness={0.35} />
          </mesh>
        </group>
        <mesh position={[1.35, 0.42, 0.45]} castShadow>
          <cylinderGeometry args={[0.14, 0.24, 0.6, 10]} />
          <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.25} />
        </mesh>
      </group>

      {/* 2. ENVIRONMENTAL AWARENESS PAVILION */}
      <group
        position={[ax, ay, az]}
        scale={hovered === 'awareness' ? 1.04 : 1.0}
        onPointerDown={(e) => {
          e.stopPropagation();
          pointerClickGuard.recordDown(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (pointerClickGuard.isTrueClick(e.clientX, e.clientY)) {
            onSelect({ kind: 'awareness', data: awarenessPavilion }, [ax, ay + 1.1, az], false);
          }
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onSelect({ kind: 'awareness', data: awarenessPavilion }, [ax, ay + 1.1, az], true);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered('awareness');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered((h) => (h === 'awareness' ? null : h));
          document.body.style.cursor = 'auto';
        }}
      >
        {(selectedId === awarenessPavilion.id || hovered === 'awareness') && (
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.55, 2.82, 36]} />
            <meshBasicMaterial color="#eab308" transparent opacity={0.9} />
          </mesh>
        )}

        {/* Circular weathered wooden terrace */}
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.35, 2.5, 0.2, 28]} />
          <meshStandardMaterial
            map={woodPBR.map}
            normalMap={woodPBR.normalMap}
            roughnessMap={woodPBR.roughnessMap}
            color="#d8c3a2"
            roughness={0.9}
            transparent={!aweActive}
            opacity={aweActive ? 1 : 0.4}
          />
        </mesh>

        {/* Pavilion Columns */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i / 6) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(ang) * 1.45, 1.12, Math.sin(ang) * 1.45]}
              castShadow
            >
              <cylinderGeometry args={[0.08, 0.09, 1.9, 10]} />
              <meshStandardMaterial
                map={woodPBR.map}
                normalMap={woodPBR.normalMap}
                color="#704a2b"
                roughness={0.85}
              />
            </mesh>
          );
        })}

        {/* Warm Conical Timber Pavilion Roof */}
        <mesh position={[0, 2.38, 0]} castShadow>
          <coneGeometry args={[2.15, 0.92, 6]} />
          <meshStandardMaterial color="#0f766e" roughness={0.62} />
        </mesh>
        <mesh position={[0, 2.88, 0]}>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.4} />
        </mesh>

        {/* Interactive Knowledge Display Boards */}
        {[-0.6, 0.6].map((bx, i) => (
          <group key={i} position={[bx, 0.85, 0.55]} rotation={[0, i === 0 ? 0.3 : -0.3, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.72, 0.58, 0.08]} />
              <meshStandardMaterial color="#1e3a2f" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[0.62, 0.46]} />
              <meshStandardMaterial
                color="#d8f8ca"
                emissive="#86efac"
                emissiveIntensity={0.35}
                roughness={0.3}
              />
            </mesh>
          </group>
        ))}

        {/* Curved Community Amphitheater Benches */}
        {[-0.5, 0, 0.5].map((ang, bi) => (
          <mesh
            key={bi}
            position={[Math.sin(ang) * 2.05, 0.34, Math.cos(ang) * 2.05]}
            rotation={[0, ang, 0]}
            castShadow
          >
            <boxGeometry args={[0.92, 0.16, 0.34]} />
            <meshStandardMaterial color="#8c5c36" roughness={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
