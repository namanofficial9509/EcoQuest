import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  buildVolunteerRig,
  createCleanupHoldBagClip,
  createCleanupPickClip,
} from '../three/characterRig';
import { CLEANUP_CENTER, getTerrainHeight } from '../three/islandMath';

interface CleanupActivityProps {
  center?: [number, number];
  rotationY?: number;
  name?: string;
  shirt1?: string;
  shirt2?: string;
}

/**
 * Two-person stream cleanup activity group standing on the grassy bank near
 * the flowing water. One volunteer bends to pick up litter and drops it toward
 * the partner's open garbage bag. Powered by THREE.AnimationMixer.
 */
export default function CleanupActivity({
  center = [CLEANUP_CENTER.x, CLEANUP_CENTER.y],
  rotationY = -0.25,
  name = 'cleanup-activity',
  shirt1 = '#f09a4a',
  shirt2 = '#2c8f78',
}: CleanupActivityProps) {
  const [cx, cz] = center;
  const groundY = useMemo(() => getTerrainHeight(cx, cz), [cx, cz]);

  // Person 1: Closer to shoreline, bends down picking up plastic bottles
  const { rig1, mixer1 } = useMemo(() => {
    const rig = buildVolunteerRig({
      name: `${name}-1`,
      skin: '#d9a47c',
      shirt: shirt1,
      pants: '#365878',
      shoes: '#303b44',
      hair: '#261c17',
      gloves: '#f2c94c',
      scale: 1.12,
    });

    // Plastic bottle being picked up by right hand
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.022, 0.09, 8),
      new THREE.MeshPhysicalMaterial({
        color: '#a8e4ff',
        transparent: true,
        opacity: 0.85,
        roughness: 0.15,
        metalness: 0.05,
      })
    );
    bottle.position.set(0, -0.02, 0.03);
    bottle.rotation.x = Math.PI * 0.45;
    rig.rightHandSocket.add(bottle);

    const mixer = new THREE.AnimationMixer(rig.root);
    mixer.clipAction(createCleanupPickClip()).play();

    return { rig1: rig, mixer1: mixer };
  }, [name, shirt1]);

  // Person 2: Holding plump dark garbage bag steady & assisting
  const { rig2, mixer2 } = useMemo(() => {
    const rig = buildVolunteerRig({
      name: `${name}-2`,
      skin: '#c9936d',
      shirt: shirt2,
      pants: '#2c3d46',
      shoes: '#475569',
      hair: '#1f1814',
      gloves: '#59d295',
      hasCap: true,
      capColor: '#1f6f50',
      scale: 1.14,
    });

    const mixer = new THREE.AnimationMixer(rig.root);
    const act = mixer.clipAction(createCleanupHoldBagClip());
    act.time = 0.4;
    act.play();

    return { rig2: rig, mixer2: mixer };
  }, [name, shirt2]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    mixer1.update(dt);
    mixer2.update(dt);
  });

  useEffect(() => {
    return () => {
      mixer1.stopAllAction();
      mixer2.stopAllAction();
    };
  }, [mixer1, mixer2]);

  return (
    <group name={name} position={[cx, groundY, cz]} rotation={[0, rotationY, 0]}>
      {/* Plump dark garbage bag positioned directly in front of Person 2 */}
      <group position={[0.02, 0.2, 0.11]} scale={1.15}>
        <mesh scale={[0.92, 1.15, 0.85]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.145, 1]} />
          <meshStandardMaterial color="#2c353b" roughness={0.42} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.055, 0.07, 10]} />
          <meshStandardMaterial color="#222b30" roughness={0.48} />
        </mesh>
      </group>

      {/* Small scattered shoreline litter props waiting to be collected */}
      {[
        [-0.4, 0.025, 0.16, 0.6],
        [-0.31, 0.025, 0.31, 1.2],
      ].map(([x, y, z, rz], idx) => (
        <mesh key={`litter-${idx}`} position={[x, y, z]} rotation={[Math.PI / 2, 0, rz]} castShadow>
          <cylinderGeometry args={[0.022, 0.025, 0.095, 8]} />
          <meshPhysicalMaterial
            color={idx === 0 ? '#9de2ff' : '#d8f3ff'}
            transparent
            opacity={0.82}
            roughness={0.18}
          />
        </mesh>
      ))}

      {/* Person 1: Bending toward the stream collecting litter */}
      <primitive
        object={rig1.root}
        position={[-0.32, getTerrainHeight(cx - 0.32, cz - 0.02) - groundY, -0.02]}
        rotation={[0, -Math.PI * 0.42, 0]}
      />

      {/* Person 2: Standing & holding the garbage bag open */}
      <primitive
        object={rig2.root}
        position={[0.31, getTerrainHeight(cx + 0.31, cz + 0.02) - groundY, 0.02]}
        rotation={[0, -Math.PI * 0.56, 0]}
      />
    </group>
  );
}
