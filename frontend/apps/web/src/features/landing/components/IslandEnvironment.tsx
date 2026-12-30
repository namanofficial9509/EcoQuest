import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import IslandTerrain from './IslandTerrain';
import IslandVegetation from './IslandVegetation';
import IslandCharacters from './IslandCharacters';
import WaterSystem from './WaterSystem';
import Waterfall from './Waterfall';
import CloudLayer from './CloudLayer';
import RenewableEnergy from './RenewableEnergy';

interface IslandEnvironmentProps {
  dragStateRef: React.MutableRefObject<{
    isDragging: boolean;
    velocityY: number;
    velocityX: number;
    rotY: number;
    rotX: number;
    resumeCooldown: number;
  }>;
  gentleMotion?: boolean;
}

/**
 * Floating drifting green leaf particles circling gently around the Eco-Island.
 */
function AtmosphericLeaves() {
  const leafRefs = useRef<Array<THREE.Mesh | null>>([]);
  const leaves = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        angle: (i / 12) * Math.PI * 2,
        radius: 3.55 + (i % 4) * 0.55,
        height: -1.2 + (i % 5) * 0.72,
        speed: 0.14 + (i % 3) * 0.05,
        bobSpeed: 0.9 + (i % 4) * 0.25,
        phase: i * 0.9,
        scale: 0.09 + (i % 3) * 0.032,
        color: i % 2 === 0 ? '#57c230' : '#329a2c',
      })),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    leaves.forEach((lf, i) => {
      const m = leafRefs.current[i];
      if (!m) return;
      const a = lf.angle + t * lf.speed;
      m.position.set(
        Math.cos(a) * lf.radius,
        lf.height + Math.sin(t * lf.bobSpeed + lf.phase) * 0.22,
        Math.sin(a) * lf.radius
      );
      m.rotation.set(
        Math.sin(t * 1.4 + lf.phase) * 0.5,
        -a + Math.PI / 2,
        Math.cos(t * 1.1 + lf.phase) * 0.65
      );
    });
  });

  return (
    <group name="atmospheric-leaves">
      {leaves.map((lf, i) => (
        <mesh
          key={`leaf-${i}`}
          ref={(el) => {
            leafRefs.current[i] = el;
          }}
          scale={[lf.scale * 1.6, lf.scale * 0.18, lf.scale * 0.85]}
        >
          <sphereGeometry args={[1, 8, 5]} />
          <meshStandardMaterial color={lf.color} roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/** Soft glowing ambient pollen / sparkle motes floating around the island. */
function AmbientMotes() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 48;

  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const r = 2.8 + Math.random() * 2.1;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = -1.6 + Math.random() * 4.2;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

  return (
    <points ref={pointsRef} geometry={geo}>
      <pointsMaterial
        color="#d8ffdf"
        size={0.075}
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Full floating Eco-Island scene orchestrator:
 * - Slow automatic rotation (~105s full revolution)
 * - Gentle floating/bobbing & subtle natural tilt
 * - Pointer drag inertia & damping that smoothly resumes auto-rotation
 */
export default function IslandEnvironment({ dragStateRef, gentleMotion = false }: IslandEnvironmentProps) {
  const islandRootRef = useRef<THREE.Group>(null);
  const haloRingRef = useRef<THREE.Mesh>(null);

  // Smoothly visible calm 360° globe rotation (~56 seconds per revolution)
  const AUTO_ROTATE_SPEED = (Math.PI * 2) / 56;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const drag = dragStateRef.current;

    if (!drag.isDragging) {
      // Smoothly damp drag inertia
      drag.rotY += drag.velocityY * dt;
      drag.rotX += drag.velocityX * dt;
      const damp = Math.exp(-3.8 * dt);
      drag.velocityY *= damp;
      drag.velocityX *= damp;

      // Gently return vertical tilt back to neutral hero angle
      drag.rotX = THREE.MathUtils.lerp(drag.rotX, 0, Math.min(1, dt * 1.4));

      // Smoothly resume slow auto-rotation after pointer release cooldown
      drag.resumeCooldown = Math.max(0, drag.resumeCooldown - dt);
      if (drag.resumeCooldown <= 0 && Math.abs(drag.velocityY) < 0.08) {
        drag.rotY += AUTO_ROTATE_SPEED * dt;
      }
    }

    if (islandRootRef.current) {
      // Subtle living floating/bobbing motion
      const bobAmp = gentleMotion ? 0.04 : 0.11;
      islandRootRef.current.position.y = 0.55 + Math.sin(t * 0.85) * bobAmp;
      islandRootRef.current.rotation.y = drag.rotY;
      islandRootRef.current.rotation.x = 0.08 + drag.rotX + Math.sin(t * 0.55) * (gentleMotion ? 0.005 : 0.015);
      islandRootRef.current.rotation.z = Math.cos(t * 0.45) * (gentleMotion ? 0.005 : 0.014);
    }

    if (haloRingRef.current) {
      haloRingRef.current.rotation.z = Math.sin(t * 0.35) * 0.04;
    }
  });

  return (
    <group>
      {/* Cloud shelf floats cleanly BELOW the globe after a soft sky gap */}
      <CloudLayer />

      {/* Larger, commanding 3D Eco-Globe coordinate frame */}
      <group ref={islandRootRef} position={[0, 0.55, 0]} scale={1.04}>
        <IslandTerrain />
        <WaterSystem />
        <Waterfall />
        <IslandVegetation />
        <IslandCharacters />
        <RenewableEnergy />
      </group>

      {/* Airy translucent orbital energy arc framing the larger globe */}
      <mesh
        ref={haloRingRef}
        position={[0, 0.35, -0.25]}
        rotation={[Math.PI * 0.47, -0.06, 0]}
      >
        <torusGeometry args={[4.42, 0.018, 8, 140]} />
        <meshBasicMaterial color="#9ef5c5" transparent opacity={0.28} />
      </mesh>

      <AtmosphericLeaves />
      <AmbientMotes />
    </group>
  );
}
