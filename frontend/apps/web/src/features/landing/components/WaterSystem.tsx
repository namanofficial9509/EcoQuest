import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STREAM_CURVE, getStreamWidth, getWaterHeightAt } from '../three/islandMath';
import { STREAM_FRAGMENT_SHADER, STREAM_VERTEX_SHADER } from '../three/waterShaders';

/**
 * Curved flowing turquoise stream seated inside the sculpted island channel,
 * powered by a custom GLSL shader with UV scrolling, ripples, foam, and Fresnel reflections.
 */
function buildStreamGeometry(): THREE.BufferGeometry {
  const lengthSegs = 88;
  const widthSegs = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const up = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    const p = STREAM_CURVE.getPoint(t);
    STREAM_CURVE.getTangent(t, tangent);
    tangent.y = 0;
    tangent.normalize();
    side.crossVectors(tangent, up).normalize();

    const halfW = getStreamWidth(t) * 1.18;
    const wy = getWaterHeightAt(t);

    for (let j = 0; j <= widthSegs; j++) {
      const v = j / widthSegs;
      const offset = (v - 0.5) * 2 * halfW;
      positions.push(p.x + side.x * offset, wy, p.z + side.z * offset);
      uvs.push(t, v);
    }
  }

  const stride = widthSegs + 1;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < widthSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      // Upward (+Y) winding for the flowing stream ribbon
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export default function WaterSystem() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const streamGeo = useMemo(() => buildStreamGeometry(), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  // Submerged smooth pebbles visible through the translucent water
  const pebbles = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; scale: number; color: string }> = [];
    for (let i = 0; i < 20; i++) {
      const t = 0.08 + (i / 20) * 0.84;
      const p = STREAM_CURVE.getPoint(t);
      const wy = getWaterHeightAt(t) - 0.095;
      const off = ((i % 3) - 1) * getStreamWidth(t) * 0.35;
      items.push({
        pos: [p.x + off, wy, p.z],
        scale: 0.045 + (i % 4) * 0.015,
        color: i % 2 === 0 ? '#69858a' : '#859fa3',
      });
    }
    return items;
  }, []);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  useEffect(() => {
    return () => {
      streamGeo.dispose();
    };
  }, [streamGeo]);

  return (
    <group name="water-system">
      {/* Animated transparent turquoise stream */}
      <mesh geometry={streamGeo} renderOrder={2}>
        <shaderMaterial
          ref={matRef}
          vertexShader={STREAM_VERTEX_SHADER}
          fragmentShader={STREAM_FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Submerged riverbed pebbles */}
      {pebbles.map((pb, idx) => (
        <mesh key={`pebble-${idx}`} position={pb.pos} scale={[pb.scale * 1.3, pb.scale * 0.55, pb.scale]}>
          <sphereGeometry args={[1, 7, 5]} />
          <meshStandardMaterial color={pb.color} roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}
