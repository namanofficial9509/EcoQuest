import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createCloudPuffTexture } from '../../landing/three/proceduralTextures';

/**
 * Living sky atmosphere for My EcoWorld:
 * - Soft drifting cloud wisps
 * - Circling silhouette songbirds over the Eco Home & restored river bend
 * - Gentle floating leaf/pollen sparkles
 */
export default function EcoWorldAtmosphere({ gentleMotion }: { gentleMotion: boolean }) {
  const cloudTex = useMemo(() => createCloudPuffTexture(), []);
  const birdRefs = useRef<Array<THREE.Group | null>>([]);
  const wingRefs = useRef<Array<THREE.Group | null>>([]);
  const cloudGroupRef = useRef<THREE.Group>(null);
  const particleRef = useRef<THREE.Points>(null);

  const cloudPositions = useMemo(
    () =>
      [
        [-14, 10.5, -16, 7.5],
        [-2, 11.4, -19, 9.0],
        [13, 10.2, -15, 7.2],
        [19, 9.2, -6, 6.4],
        [-19, 9.5, -5, 6.2],
      ] as Array<[number, number, number, number]>,
    []
  );

  const pollenGeo = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 24;
      arr[i * 3 + 1] = 0.8 + Math.random() * 5.8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return geo;
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const t = clock.getElapsedTime();
    const speed = gentleMotion ? 0.35 : 1;

    if (cloudGroupRef.current) {
      cloudGroupRef.current.position.x = Math.sin(t * 0.05 * speed) * 1.6;
    }

    birdRefs.current.forEach((bird, idx) => {
      if (!bird) return;
      const a = t * (0.28 + idx * 0.06) * speed + idx * 1.5;
      const rad = 5.5 + (idx % 3) * 2.1;
      const y = 5.2 + Math.sin(t * 0.9 + idx) * 0.45 + (idx % 2) * 0.8;
      const bx = Math.cos(a) * rad + 1.2;
      const bz = Math.sin(a) * rad * 0.72 - 1.5;
      bird.position.set(bx, y, bz);
      bird.rotation.y = -a + Math.PI / 2;

      const wing = wingRefs.current[idx];
      if (wing) {
        const flap = Math.sin(t * 7.5 + idx * 2.1) * 0.45;
        wing.rotation.z = flap;
      }
    });

    if (particleRef.current) {
      particleRef.current.rotation.y += Math.min(rawDelta, 0.05) * 0.025 * speed;
    }
  });

  return (
    <group>
      {/* Drifting soft clouds */}
      <group ref={cloudGroupRef}>
        {cloudPositions.map(([cx, cy, cz, scale], i) => (
          <sprite key={i} position={[cx, cy, cz]} scale={[scale, scale * 0.45, 1]}>
            <spriteMaterial map={cloudTex} transparent opacity={0.78} depthWrite={false} />
          </sprite>
        ))}
      </group>

      {/* Circling live birds */}
      {[0, 1, 2, 3, 4].map((idx) => (
        <group
          key={idx}
          ref={(el) => {
            birdRefs.current[idx] = el;
          }}
          scale={0.85}
        >
          <mesh>
            <coneGeometry args={[0.06, 0.24, 6]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          <group
            ref={(el) => {
              wingRefs.current[idx] = el;
            }}
          >
            <mesh position={[-0.18, 0.02, 0]} rotation={[0, 0, 0.2]}>
              <boxGeometry args={[0.32, 0.02, 0.09]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
            <mesh position={[0.18, 0.02, 0]} rotation={[0, 0, -0.2]}>
              <boxGeometry args={[0.32, 0.02, 0.09]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Gentle golden pollen & leaf motes */}
      <points ref={particleRef} geometry={pollenGeo}>
        <pointsMaterial
          color="#e4f99b"
          size={0.12}
          transparent
          opacity={0.72}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
