import { useEffect, useMemo } from 'react';
import { createSolarPanelTexture } from '../../landing/three/proceduralTextures';
import {
  createOrganicCanopyGeometry,
  createStuccoPBRTextures,
  createWoodPlankPBRTextures,
} from '../three/ecoWorldTextures';
import { getWorldHeight } from '../data/ecoWorldData';

/**
 * High-craft PBR Eco-Cabin anchoring My EcoWorld:
 * - Lime-plaster stucco walls + weathered cedar timber plank siding (normal/roughness/AO maps)
 * - Slanted living green roof with displaced organic moss mounds & metallic bronze fascia trim
 * - Specular monocrystalline solar panel array (clearcoat: 0.85)
 * - Reflective glass windows (MeshPhysicalMaterial) over warm glowing amber interior backing
 */
export default function EcoHome() {
  const solarTex = useMemo(() => createSolarPanelTexture(), []);
  const woodPBR = useMemo(() => createWoodPlankPBRTextures(1.2, 1.0), []);
  const deckWoodPBR = useMemo(() => createWoodPlankPBRTextures(2.2, 0.8), []);
  const stuccoPBR = useMemo(() => createStuccoPBRTextures(2, 1), []);
  const roofMossGeo = useMemo(
    () => createOrganicCanopyGeometry(1, 5.2, '#82aa48', '#4d823b', '#2b5526'),
    []
  );
  const herbGeo = useMemo(
    () => createOrganicCanopyGeometry(1, 9.7, '#79a845', '#448238', '#255224'),
    []
  );

  useEffect(() => {
    return () => {
      solarTex.dispose();
      woodPBR.dispose();
      deckWoodPBR.dispose();
      stuccoPBR.dispose();
      roofMossGeo.dispose();
      herbGeo.dispose();
    };
  }, [solarTex, woodPBR, deckWoodPBR, stuccoPBR, roofMossGeo, herbGeo]);

  const y = getWorldHeight(0, -2.2);

  return (
    <group position={[0, y, -2.2]} name="eco-home">
      {/* Grounded stone patio terrace */}
      <mesh position={[0, 0.09, 0.35]} receiveShadow castShadow>
        <boxGeometry args={[4.5, 0.18, 4.1]} />
        <meshStandardMaterial color="#cfc8b8" roughness={0.93} metalness={0.02} />
      </mesh>
      {/* Stone step edge leading to dirt path */}
      <mesh position={[0, 0.04, 2.5]} receiveShadow castShadow>
        <boxGeometry args={[1.6, 0.08, 0.45]} />
        <meshStandardMaterial color="#b9b1a0" roughness={0.94} />
      </mesh>

      {/* Main cream lime-plaster stucco house body */}
      <mesh position={[0, 1.05, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[3.35, 1.85, 2.55]} />
        <meshStandardMaterial
          map={stuccoPBR.map}
          normalMap={stuccoPBR.normalMap}
          roughnessMap={stuccoPBR.roughnessMap}
          aoMap={stuccoPBR.aoMap}
          aoMapIntensity={0.45}
          roughness={0.92}
        />
      </mesh>

      {/* Vertical weathered cedar timber plank siding wing */}
      <mesh position={[1.05, 1.05, 0.45]} castShadow receiveShadow>
        <boxGeometry args={[1.28, 1.82, 1.65]} />
        <meshStandardMaterial
          map={woodPBR.map}
          normalMap={woodPBR.normalMap}
          bumpMap={woodPBR.bumpMap}
          bumpScale={0.06}
          roughnessMap={woodPBR.roughnessMap}
          aoMap={woodPBR.aoMap}
          aoMapIntensity={0.5}
          roughness={0.86}
        />
      </mesh>

      {/* Slanted living green roof base */}
      <mesh position={[0, 2.22, -0.12]} rotation={[0.16, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.95, 0.26, 3.15]} />
        <meshStandardMaterial color="#48753c" roughness={0.94} />
      </mesh>
      {/* Metallic dark-bronze roof drip edge / trim flashing */}
      <mesh position={[0, 2.09, -0.12]} rotation={[0.16, 0, 0]} castShadow>
        <boxGeometry args={[4.06, 0.08, 3.26]} />
        <meshStandardMaterial color="#2f3632" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Slim metal gutter & downspout */}
      <mesh position={[0, 1.86, 1.48]} castShadow>
        <boxGeometry args={[4.08, 0.07, 0.09]} />
        <meshStandardMaterial color="#3c4642" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[-1.92, 1.02, 1.25]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 1.65, 8]} />
        <meshStandardMaterial color="#3c4642" metalness={0.78} roughness={0.32} />
      </mesh>

      {/* Displaced organic living-roof moss & sedum mounds (no smooth spheres) */}
      {[
        [-1.25, 2.42, -0.7, 0.26, 0.19],
        [-0.52, 2.39, -0.35, 0.31, 0.21],
        [0.42, 2.41, -0.68, 0.28, 0.2],
        [1.22, 2.38, -0.25, 0.29, 0.22],
        [0.85, 2.32, 0.38, 0.25, 0.18],
      ].map(([ox, oy, oz, sx, sy], i) => (
        <mesh
          key={i}
          geometry={roofMossGeo}
          position={[ox, oy, oz]}
          rotation={[0, i * 1.15, 0]}
          scale={[sx * 1.35, sy, sx * 1.1]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial vertexColors roughness={0.92} metalness={0.01} />
        </mesh>
      ))}

      {/* Specular Monocrystalline Rooftop Solar Panel Array (clearcoat: 0.85) */}
      <group position={[-0.65, 2.46, 0.42]} rotation={[0.42, 0, 0]}>
        {/* Anodized aluminum mounting frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.76, 0.05, 1.1]} />
          <meshStandardMaterial color="#8f9aa3" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Clearcoated monocrystalline glass cells */}
        <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.66, 0.025, 1.0]} />
          <meshPhysicalMaterial
            map={solarTex}
            roughness={0.14}
            metalness={0.55}
            clearcoat={0.85}
            clearcoatRoughness={0.1}
            reflectivity={0.95}
            emissive="#104182"
            emissiveIntensity={0.09}
          />
        </mesh>
      </group>

      {/* Reflective Glass Windows with Warm Interior Glow & Mullions */}
      {[-0.95, -0.15].map((wx, i) => (
        <group key={i} position={[wx, 1.1, 1.14]}>
          {/* Dark timber window frame */}
          <mesh castShadow>
            <boxGeometry args={[0.66, 0.86, 0.07]} />
            <meshStandardMaterial
              map={woodPBR.map}
              roughness={0.82}
              color="#634024"
            />
          </mesh>
          {/* Warm interior emissive pane */}
          <mesh position={[0, 0, 0.016]}>
            <boxGeometry args={[0.52, 0.72, 0.03]} />
            <meshStandardMaterial
              color="#ffdf94"
              emissive="#ffae42"
              emissiveIntensity={0.78}
              roughness={0.45}
            />
          </mesh>
          {/* Exterior reflective clearcoated glass layer */}
          <mesh position={[0, 0, 0.038]}>
            <planeGeometry args={[0.52, 0.72]} />
            <meshPhysicalMaterial
              color="#d8f0ff"
              transparent
              opacity={0.34}
              roughness={0.06}
              metalness={0.1}
              clearcoat={1.0}
              clearcoatRoughness={0.05}
              reflectivity={0.95}
            />
          </mesh>
          {/* Cross window mullion bars */}
          <mesh position={[0, 0, 0.044]}>
            <boxGeometry args={[0.54, 0.03, 0.02]} />
            <meshStandardMaterial color="#4c311b" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.044]}>
            <boxGeometry args={[0.03, 0.74, 0.02]} />
            <meshStandardMaterial color="#4c311b" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Panelled Timber Entry Door */}
      <mesh position={[1.05, 0.72, 1.29]} castShadow>
        <boxGeometry args={[0.68, 1.18, 0.07]} />
        <meshStandardMaterial
          map={woodPBR.map}
          normalMap={woodPBR.normalMap}
          roughness={0.78}
          color="#6e4323"
        />
      </mesh>
      <mesh position={[1.26, 0.7, 1.34]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color="#d9a520" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Weathered Timber Front Veranda Deck & Pergola */}
      <mesh position={[-0.1, 0.2, 1.65]} receiveShadow castShadow>
        <boxGeometry args={[3.5, 0.14, 1.15]} />
        <meshStandardMaterial
          map={deckWoodPBR.map}
          normalMap={deckWoodPBR.normalMap}
          bumpMap={deckWoodPBR.bumpMap}
          bumpScale={0.05}
          roughnessMap={deckWoodPBR.roughnessMap}
          aoMap={deckWoodPBR.aoMap}
          roughness={0.88}
        />
      </mesh>
      {[-1.55, 0.2, 1.55].map((px, i) => (
        <mesh key={i} position={[px, 1.1, 2.08]} castShadow>
          <boxGeometry args={[0.11, 1.82, 0.11]} />
          <meshStandardMaterial map={woodPBR.map} roughness={0.84} color="#6b472a" />
        </mesh>
      ))}
      <mesh position={[0, 2.0, 2.08]} castShadow>
        <boxGeometry args={[3.58, 0.12, 0.18]} />
        <meshStandardMaterial map={woodPBR.map} roughness={0.84} color="#6b472a" />
      </mesh>

      {/* Rainwater Harvesting Barrel with Steel Hoops */}
      <group position={[-1.98, 0.56, 0.2]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.31, 0.29, 0.86, 16]} />
          <meshStandardMaterial color="#2f6690" roughness={0.46} metalness={0.18} />
        </mesh>
        {[-0.28, 0.28].map((hy, hi) => (
          <mesh key={hi} position={[0, hy, 0]}>
            <cylinderGeometry args={[0.315, 0.315, 0.04, 16]} />
            <meshStandardMaterial color="#374151" metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Raised Cedar Herb Planter Box with Organic Foliage */}
      <mesh position={[-1.15, 0.28, 2.55]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.28, 0.55]} />
        <meshStandardMaterial map={woodPBR.map} roughness={0.9} color="#7d5232" />
      </mesh>
      {[-1.4, -1.15, -0.9].map((gx, i) => (
        <mesh
          key={i}
          geometry={herbGeo}
          position={[gx, 0.48, 2.55]}
          rotation={[0, i * 1.6, 0]}
          scale={[0.17, 0.15, 0.16]}
          castShadow
        >
          <meshStandardMaterial vertexColors roughness={0.88} />
        </mesh>
      ))}

      {/* Warm Brass Porch Lantern */}
      <mesh position={[0.62, 1.35, 1.34]}>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshStandardMaterial
          color="#fff4cc"
          emissive="#fbbf24"
          emissiveIntensity={1.55}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        position={[0.6, 1.45, 1.85]}
        color="#ffcf82"
        intensity={2.1}
        distance={6.2}
        decay={2}
      />
    </group>
  );
}
