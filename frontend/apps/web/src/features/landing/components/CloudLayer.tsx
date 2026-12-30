import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createCloudPuffTexture } from '../three/proceduralTextures';

interface CloudClusterDef {
  basePos: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
  opacity: number;
  topTint: string;
  shadeTint: string;
}

/**
 * Soft drifting cloud bank positioned strictly BELOW the floating Eco-Globe
 * after a clean open sky gap — never covering any text or hiding the sculpted
 * rocky globe base. Uses sky-blue underside shading so clouds read clearly
 * against the pale mint hero background.
 */
export default function CloudLayer() {
  const cloudTex = useMemo(() => createCloudPuffTexture(), []);
  const groupRefs = useRef<Array<THREE.Group | null>>([]);

  const clusters = useMemo<CloudClusterDef[]>(
    () => [
      // Distinct soft horizontal cloud shelf cleanly below the island base (y = -2.95 to -3.35)
      { basePos: [-2.65, -3.05, 0.45], scale: 2.05, speed: 0.16, phase: 0.2, opacity: 0.88, topTint: '#ffffff', shadeTint: '#b8dbf2' },
      { basePos: [-1.1, -3.18, 0.85], scale: 2.4, speed: 0.13, phase: 1.5, opacity: 0.92, topTint: '#ffffff', shadeTint: '#b3d7f0' },
      { basePos: [0.45, -3.22, 0.95], scale: 2.55, speed: 0.12, phase: 2.8, opacity: 0.94, topTint: '#ffffff', shadeTint: '#b5d9f1' },
      { basePos: [2.1, -3.08, 0.55], scale: 2.15, speed: 0.15, phase: 4.1, opacity: 0.88, topTint: '#ffffff', shadeTint: '#badcf3' },
      // Soft secondary back layer for depth
      { basePos: [-1.6, -3.4, -0.75], scale: 2.6, speed: 0.1, phase: 0.9, opacity: 0.72, topTint: '#f0f8ff', shadeTint: '#b8dcf4' },
      { basePos: [1.35, -3.38, -0.65], scale: 2.5, speed: 0.11, phase: 3.3, opacity: 0.72, topTint: '#eff7fe', shadeTint: '#b7dbf2' },
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    clusters.forEach((c, idx) => {
      const grp = groupRefs.current[idx];
      if (!grp) return;
      grp.position.x = c.basePos[0] + Math.sin(t * c.speed + c.phase) * 0.28;
      grp.position.y = c.basePos[1] + Math.cos(t * c.speed * 0.7 + c.phase) * 0.05;
    });
  });

  useEffect(() => {
    return () => {
      cloudTex.dispose();
    };
  }, [cloudTex]);

  return (
    <group name="cloud-layer">
      {clusters.map((c, idx) => (
        <group
          key={`cloud-${idx}`}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
          position={c.basePos}
        >
          {/* Soft cool sky-blue underside shadow puff */}
          <sprite position={[0, -c.scale * 0.14, -0.08]} scale={[c.scale * 1.48, c.scale * 0.58, 1]} renderOrder={1}>
            <spriteMaterial map={cloudTex} color={c.shadeTint} transparent opacity={c.opacity * 0.85} depthWrite={false} />
          </sprite>
          {/* Crisp bright sunlit top puff */}
          <sprite scale={[c.scale * 1.38, c.scale * 0.62, 1]} renderOrder={1}>
            <spriteMaterial map={cloudTex} color={c.topTint} transparent opacity={c.opacity} depthWrite={false} />
          </sprite>
          <sprite position={[-c.scale * 0.36, -c.scale * 0.06, 0.06]} scale={[c.scale * 0.9, c.scale * 0.48, 1]} renderOrder={1}>
            <spriteMaterial map={cloudTex} color={c.topTint} transparent opacity={c.opacity * 0.9} depthWrite={false} />
          </sprite>
          <sprite position={[c.scale * 0.38, -c.scale * 0.04, 0.05]} scale={[c.scale * 0.88, c.scale * 0.46, 1]} renderOrder={1}>
            <spriteMaterial map={cloudTex} color="#f5fbff" transparent opacity={c.opacity * 0.88} depthWrite={false} />
          </sprite>
        </group>
      ))}
    </group>
  );
}
