import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ECO_CITY_CENTER, SOLAR_CENTER, getTerrainHeight } from '../three/islandMath';
import {
  createEcoFacadeTexture,
  createSignpostTexture,
  createSolarPanelTexture,
} from '../three/proceduralTextures';

interface TurbineProps {
  position: [number, number, number];
  scale?: number;
  speed?: number;
  phase?: number;
}

/** Sleek stylized wind turbine with continuously rotating aerodynamic blades. */
function WindTurbine({ position, scale = 1, speed = 1.35, phase = 0 }: TurbineProps) {
  const rotorRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (rotorRef.current) {
      rotorRef.current.rotation.z -= Math.min(delta, 0.05) * speed;
    }
  });

  useEffect(() => {
    if (rotorRef.current) {
      rotorRef.current.rotation.z = phase;
    }
  }, [phase]);

  return (
    <group position={position} scale={scale}>
      {/* Grounded concrete collar */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[0.075, 0.095, 0.08, 12]} />
        <meshStandardMaterial color="#cfd9d6" roughness={0.85} />
      </mesh>
      {/* Tapered white mast */}
      <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.026, 0.052, 1.32, 12]} />
        <meshStandardMaterial color="#f5f9f8" roughness={0.38} metalness={0.18} />
      </mesh>
      {/* Nacelle housing */}
      <mesh position={[0, 1.34, 0.02]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.042, 0.11, 6, 10]} />
        <meshStandardMaterial color="#eef5f3" roughness={0.32} metalness={0.22} />
      </mesh>
      {/* Spinning rotor hub + 3 slender tapered blades */}
      <group ref={rotorRef} position={[0, 1.34, 0.11]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.04, 0.09, 10]} />
          <meshStandardMaterial color="#dce8e5" roughness={0.3} metalness={0.25} />
        </mesh>
        {[0, 1, 2].map((b) => (
          <group key={b} rotation={[0, 0, (b * Math.PI * 2) / 3]}>
            <mesh position={[0, 0.34, 0]} rotation={[0, 0.18, 0]} castShadow>
              <boxGeometry args={[0.044, 0.64, 0.014]} />
              <meshStandardMaterial color="#ffffff" roughness={0.28} metalness={0.14} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Renewable energy & sustainable infrastructure crowning the upper Eco-Island hills:
 * - 3 rotating wind turbines
 * - Angled reflective PBR solar panel array
 * - Sleek green-architecture eco-city glass buildings
 * - Wooden EcoQuest trail signpost near the stream bank
 */
export default function RenewableEnergy() {
  const solarTex = useMemo(() => createSolarPanelTexture(), []);
  const facadeTex = useMemo(() => createEcoFacadeTexture(), []);
  const signTex = useMemo(() => createSignpostTexture(), []);

  const turbines = useMemo(
    () => [
      { x: 0.42, z: -1.92, scale: 1.04, speed: 1.32, phase: 0.2 },
      { x: 1.24, z: -1.82, scale: 0.88, speed: 1.54, phase: 1.6 },
      { x: 1.72, z: -1.35, scale: 0.72, speed: 1.18, phase: 3.1 },
    ],
    []
  );

  const buildings = useMemo(
    () => [
      { dx: -0.28, dz: 0.04, w: 0.24, h: 0.56, d: 0.22 },
      { dx: 0.02, dz: -0.06, w: 0.22, h: 0.72, d: 0.22 },
      { dx: 0.28, dz: 0.06, w: 0.26, h: 0.44, d: 0.2 },
      { dx: 0.14, dz: 0.22, w: 0.18, h: 0.34, d: 0.18 },
      { dx: -0.1, dz: 0.24, w: 0.2, h: 0.28, d: 0.18 },
    ],
    []
  );

  const signX = 1.66;
  const signZ = 1.85;
  const signY = useMemo(() => getTerrainHeight(signX, signZ), []);

  useEffect(() => {
    return () => {
      solarTex.dispose();
      facadeTex.dispose();
      signTex.dispose();
    };
  }, [solarTex, facadeTex, signTex]);

  return (
    <group name="renewable-energy">
      {/* Three rotating wind turbines */}
      {turbines.map((t, i) => (
        <WindTurbine
          key={`turbine-${i}`}
          position={[t.x, getTerrainHeight(t.x, t.z) - 0.04, t.z]}
          scale={t.scale}
          speed={t.speed}
          phase={t.phase}
        />
      ))}

      {/* Sustainable Eco-City glass tower cluster */}
      <group name="eco-city">
        {buildings.map((b, i) => {
          const bx = ECO_CITY_CENTER.x + b.dx;
          const bz = ECO_CITY_CENTER.y + b.dz;
          const by = getTerrainHeight(bx, bz) - 0.05;
          return (
            <group key={`bldg-${i}`} position={[bx, by, bz]}>
              <mesh position={[0, b.h * 0.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[b.w, b.h, b.d]} />
                <meshPhysicalMaterial
                  map={facadeTex}
                  roughness={0.22}
                  metalness={0.35}
                  clearcoat={0.65}
                  clearcoatRoughness={0.18}
                />
              </mesh>
              {/* Rooftop living green garden cap */}
              <mesh position={[0, b.h + 0.015, 0]}>
                <boxGeometry args={[b.w * 0.88, 0.032, b.d * 0.88]} />
                <meshStandardMaterial color="#4cb848" roughness={0.8} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Reflective photovoltaic solar panel array */}
      <group
        name="solar-array"
        position={[SOLAR_CENTER.x, getTerrainHeight(SOLAR_CENTER.x, SOLAR_CENTER.y), SOLAR_CENTER.y]}
        rotation={[0, -0.35, 0]}
      >
        {[0, 1].map((row) =>
          [-0.26, 0, 0.26].map((col, ci) => (
            <group key={`panel-${row}-${ci}`} position={[col, 0.06 - row * 0.01, (row - 0.5) * 0.28]}>
              {/* Support strut */}
              <mesh position={[0, 0.03, 0]} castShadow>
                <cylinderGeometry args={[0.012, 0.016, 0.14, 6]} />
                <meshStandardMaterial color="#9aa7b0" metalness={0.75} roughness={0.35} />
              </mesh>
              {/* Tilted reflective solar frame + photovoltaic glass */}
              <group position={[0, 0.095, 0]} rotation={[-0.48, 0, 0]}>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[0.23, 0.018, 0.18]} />
                  <meshStandardMaterial color="#dce4e8" metalness={0.7} roughness={0.32} />
                </mesh>
                <mesh position={[0, 0.011, 0]}>
                  <boxGeometry args={[0.205, 0.008, 0.155]} />
                  <meshPhysicalMaterial
                    map={solarTex}
                    roughness={0.14}
                    metalness={0.62}
                    clearcoat={0.9}
                    clearcoatRoughness={0.1}
                  />
                </mesh>
              </group>
            </group>
          ))
        )}
      </group>

      {/* Wooden EcoQuest leaf signpost near the stream bank */}
      <group position={[signX, signY - 0.02, signZ]} rotation={[0, -0.38, 0]}>
        <mesh position={[0, 0.17, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.024, 0.36, 7]} />
          <meshStandardMaterial color="#6e4b2c" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.27, 0.01]} castShadow>
          <boxGeometry args={[0.28, 0.18, 0.028]} />
          <meshStandardMaterial map={signTex} roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
}
