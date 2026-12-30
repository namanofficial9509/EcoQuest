import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  buildVolunteerRig,
  createPlanterAssistClip,
  createPlanterDigClip,
} from '../three/characterRig';
import { PLANTATION_CENTER, getTerrainHeight } from '../three/islandMath';

interface PlantationActivityProps {
  center?: [number, number];
  rotationY?: number;
  name?: string;
  shirt1?: string;
  shirt2?: string;
}

/**
 * Two-person plantation activity group kneeling around a fresh soil mound
 * and young swaying sapling. Both volunteers are articulated human rigs driven
 * by real THREE.AnimationMixer looping keyframe clips.
 */
export default function PlantationActivity({
  center = [PLANTATION_CENTER.x, PLANTATION_CENTER.y],
  rotationY = 0.18,
  name = 'plantation-activity',
  shirt1 = '#e8b83a',
  shirt2 = '#70b9f0',
}: PlantationActivityProps) {
  const saplingRef = useRef<THREE.Group>(null);
  const dropletRef = useRef<THREE.Mesh>(null);
  const [cx, cz] = center;

  const groundY = useMemo(() => getTerrainHeight(cx, cz), [cx, cz]);

  // Build Person 1 (kneeling male planter with backpack & trowel)
  const { rig1, mixer1 } = useMemo(() => {
    const rig = buildVolunteerRig({
      name: `${name}-1`,
      skin: '#e0ad86',
      shirt: shirt1,
      pants: '#344149',
      shoes: '#5c4028',
      hair: '#2b2019',
      hasBackpack: true,
      backpackColor: '#3a4c57',
      scale: 1.18,
    });

    // Attach gardening trowel prop directly to right hand socket
    const trowel = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.014, 0.09, 8),
      new THREE.MeshStandardMaterial({ color: '#7a4d2c', roughness: 0.85 })
    );
    handle.rotation.x = Math.PI / 2;
    trowel.add(handle);
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.008, 0.078),
      new THREE.MeshStandardMaterial({ color: '#b5bec4', metalness: 0.82, roughness: 0.28 })
    );
    blade.position.set(0, 0, 0.078);
    trowel.add(blade);
    rig.rightHandSocket.add(trowel);

    const mixer = new THREE.AnimationMixer(rig.root);
    const action = mixer.clipAction(createPlanterDigClip());
    action.play();

    return { rig1: rig, mixer1: mixer };
  }, [name, shirt1]);

  // Build Person 2 (kneeling female assistant with cap, ponytail & watering can)
  const { rig2, mixer2 } = useMemo(() => {
    const rig = buildVolunteerRig({
      name: `${name}-2`,
      skin: '#e8b994',
      shirt: shirt2,
      pants: '#2f4558',
      shoes: '#4b5563',
      hair: '#241a15',
      gloves: '#2fa84f',
      hasCap: true,
      capColor: '#365878',
      hasPonytail: true,
      scale: 1.14,
    });

    // Attach cute green watering can prop to right hand socket
    const can = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.052, 0.09, 10),
      new THREE.MeshStandardMaterial({ color: '#39b54a', roughness: 0.45, metalness: 0.08 })
    );
    body.position.set(0, -0.04, 0.05);
    can.add(body);
    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.014, 0.1, 8),
      new THREE.MeshStandardMaterial({ color: '#2ea03d', roughness: 0.45 })
    );
    spout.position.set(0, -0.025, 0.115);
    spout.rotation.x = 1.1;
    can.add(spout);
    rig.rightHandSocket.add(can);

    const mixer = new THREE.AnimationMixer(rig.root);
    const action = mixer.clipAction(createPlanterAssistClip());
    action.time = 0.6;
    action.play();

    return { rig2: rig, mixer2: mixer };
  }, [name, shirt2]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    mixer1.update(dt);
    mixer2.update(dt);

    // Gentle living breeze sway on the young sapling
    const t = state.clock.elapsedTime;
    if (saplingRef.current) {
      saplingRef.current.rotation.z = Math.sin(t * 1.8) * 0.06;
      saplingRef.current.rotation.x = Math.cos(t * 1.3) * 0.035;
    }
    // Subtle falling water droplet glint while assistant waters
    if (dropletRef.current) {
      const cycle = (t * 0.9) % 1;
      const pouring = Math.sin(t * 1.45) > 0.1;
      dropletRef.current.visible = pouring;
      dropletRef.current.position.set(0.32, 0.4 - cycle * 0.34, 0.04);
      dropletRef.current.scale.setScalar(1 - cycle * 0.4);
    }
  });

  useEffect(() => {
    return () => {
      mixer1.stopAllAction();
      mixer2.stopAllAction();
    };
  }, [mixer1, mixer2]);

  return (
    <group name={name} position={[cx, groundY, cz]} rotation={[0, rotationY, 0]}>
      {/* Fresh tilled soil mound */}
      <mesh position={[0, 0.02, 0]} scale={[1.38, 0.5, 1.2]} receiveShadow castShadow>
        <sphereGeometry args={[0.22, 14, 10]} />
        <meshStandardMaterial color="#4e3422" roughness={0.96} />
      </mesh>

      {/* Young vibrant green sapling in the center */}
      <group ref={saplingRef} position={[0, 0.05, 0]} scale={1.18}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.013, 0.024, 0.44, 7]} />
          <meshStandardMaterial color="#6b4a2b" roughness={0.9} />
        </mesh>
        {[
          [0, 0.43, 0, 0.25, 0.3, 0],
          [0.065, 0.36, 0.03, 0.72, -0.5, -0.55],
          [-0.065, 0.33, -0.02, -0.68, 0.45, 0.62],
          [0.045, 0.27, -0.06, -0.65, -0.25, -0.4],
          [-0.055, 0.38, 0.05, 0.62, 0.4, 0.45],
        ].map(([x, y, z, rx, ry, rz], idx) => (
          <mesh
            key={`sap-leaf-${idx}`}
            position={[x, y, z]}
            rotation={[rx, ry, rz]}
            scale={[0.058, 0.016, 0.11]}
            castShadow
          >
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#5fd12e' : '#3ca82a'} roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* Subtle animated water droplet from watering can */}
      <mesh ref={dropletRef} visible={false}>
        <sphereGeometry args={[0.02, 6, 6]} />
        <meshBasicMaterial color="#9aeaff" transparent opacity={0.9} />
      </mesh>

      {/* Person 1: Male kneeling planter (left side facing sapling) */}
      <primitive
        object={rig1.root}
        position={[-0.5, getTerrainHeight(cx - 0.5, cz + 0.04) - groundY, 0.04]}
        rotation={[0, Math.PI * 0.48, 0]}
      />

      {/* Person 2: Female kneeling assistant (right side facing sapling) */}
      <primitive
        object={rig2.root}
        position={[0.5, getTerrainHeight(cx + 0.5, cz + 0.04) - groundY, 0.04]}
        rotation={[0, -Math.PI * 0.5, 0]}
      />
    </group>
  );
}
