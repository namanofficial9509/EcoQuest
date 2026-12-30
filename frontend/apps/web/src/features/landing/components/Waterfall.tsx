import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WATERFALL_LIP } from '../three/islandMath';
import { createCloudPuffTexture } from '../three/proceduralTextures';
import { WATERFALL_FRAGMENT_SHADER, WATERFALL_VERTEX_SHADER } from '../three/waterShaders';

/**
 * Prominent silky foaming waterfall cascading off the front stream lip across
 * the deeper rocky base straight down through the air gap into the cloud shelf.
 */
function buildWaterfallGeometry(): THREE.BufferGeometry {
  const width = 0.94;
  const height = 3.55;
  const segX = 26;
  const segY = 44;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const yOrig = pos.getY(i);
    const vDown = (height / 2 - yOrig) / height;

    const forwardCurve = Math.sin(Math.min(1, vDown * 2.1) * (Math.PI * 0.5)) * 0.46;
    const dropY = -vDown * height;
    const archZ = -Math.pow(Math.abs(x) / (width * 0.5), 2) * 0.09;

    pos.setXYZ(i, x, dropY, forwardCurve + archZ);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function Waterfall() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const sprayRef = useRef<THREE.Points>(null);

  const waterfallGeo = useMemo(() => buildWaterfallGeometry(), []);
  const mistTex = useMemo(() => createCloudPuffTexture(), []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const particleCount = 100;
  const { particleGeo, particleSeeds } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const progress = Math.random();
      const spreadX = (Math.random() - 0.5) * 0.92;
      positions[i * 3] = spreadX;
      positions[i * 3 + 1] = -progress * 3.35;
      positions[i * 3 + 2] = 0.3 + Math.random() * 0.42;

      seeds[i * 3] = progress;
      seeds[i * 3 + 1] = spreadX;
      seeds[i * 3 + 2] = 0.36 + Math.random() * 0.54;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { particleGeo: geo, particleSeeds: seeds };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += dt;
    }

    if (sprayRef.current) {
      const posAttr = sprayRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let p = particleSeeds[i * 3] + dt * particleSeeds[i * 3 + 2] * 0.52;
        if (p > 1) p -= 1;
        particleSeeds[i * 3] = p;

        const baseX = particleSeeds[i * 3 + 1];
        const widen = 1 + p * 0.85;
        posAttr.setXYZ(
          i,
          baseX * widen,
          -p * 3.35,
          0.32 + Math.sin(p * Math.PI) * 0.25 + (p > 0.78 ? (p - 0.78) * 0.95 : 0)
        );
      }
      posAttr.needsUpdate = true;
    }
  });

  useEffect(() => {
    return () => {
      waterfallGeo.dispose();
      particleGeo.dispose();
      mistTex.dispose();
    };
  }, [waterfallGeo, particleGeo, mistTex]);

  return (
    <group
      name="island-waterfall"
      position={[WATERFALL_LIP.x, WATERFALL_LIP.y + 0.03, WATERFALL_LIP.z - 0.08]}
    >
      {/* Main rushing animated whitewater sheet */}
      <mesh geometry={waterfallGeo} renderOrder={3}>
        <shaderMaterial
          ref={matRef}
          vertexShader={WATERFALL_VERTEX_SHADER}
          fragmentShader={WATERFALL_FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Lush inner volumetric foam core */}
      <mesh geometry={waterfallGeo} scale={[0.78, 0.96, 0.92]} position={[0, -0.02, 0.05]} renderOrder={3}>
        <meshBasicMaterial color="#e9fcff" transparent opacity={0.44} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Thick whitewater crest foam tumbling cleanly over the lip */}
      {[-0.3, -0.1, 0.1, 0.3].map((cx, i) => (
        <mesh key={`crest-${i}`} position={[cx, 0.015, 0.15]} scale={[0.21, 0.1, 0.18]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#f5fdff" roughness={0.45} transparent opacity={0.94} />
        </mesh>
      ))}

      {/* Billowing waterfall mist & spray droplets */}
      <points ref={sprayRef} geometry={particleGeo} renderOrder={4}>
        <pointsMaterial
          map={mistTex}
          color="#f7fdff"
          size={0.46}
          transparent
          opacity={0.46}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Splash mist directly where the waterfall meets the lower cloud shelf */}
      {[
        [-0.38, -3.12, 0.56, 1.55],
        [0.02, -3.08, 0.62, 1.85],
        [0.42, -3.14, 0.54, 1.5],
      ].map(([x, y, z, s], i) => (
        <sprite key={`wf-mist-${i}`} position={[x, y, z]} scale={[s, s * 0.62, 1]} renderOrder={4}>
          <spriteMaterial map={mistTex} color="#ffffff" transparent opacity={0.86} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}
