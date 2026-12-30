import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import EcoWorldTerrain from './EcoWorldTerrain';
import EcoHome from './EcoHome';
import EcoWorldRiver from './EcoWorldRiver';
import EcoWorldTrees from './EcoWorldTrees';
import EcoWorldHubs from './EcoWorldHubs';
import EcoWorldAtmosphere from './EcoWorldAtmosphere';
import {
  getWorldHeight,
  type AwarenessPavilionRecord,
  type ComputedTreeWorldState,
  type RecyclingHubRecord,
  type SelectedWorldObject,
  type WaterSegmentRecord,
  type WorldCategory,
} from '../data/ecoWorldData';

export const DEFAULT_CAMERA_POS: [number, number, number] = [-1.5, 11.2, 19.8];
export const DEFAULT_CAMERA_TARGET: [number, number, number] = [0.8, 0.6, -0.6];

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  varying vec3 vWorldDir;
  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uBottomColor;
  uniform vec3 uSunDir;
  void main() {
    float h = vWorldDir.y;
    vec3 col = h >= 0.0
      ? mix(uHorizonColor, uZenithColor, pow(clamp(h, 0.0, 1.0), 0.58))
      : mix(uHorizonColor, uBottomColor, pow(clamp(-h, 0.0, 1.0), 0.65));

    // Soft golden-hour sun disc & atmospheric halo
    float sunAmt = max(dot(vWorldDir, normalize(uSunDir)), 0.0);
    col += vec3(1.0, 0.85, 0.56) * pow(sunAmt, 10.0) * 0.24;
    col += vec3(1.0, 0.94, 0.78) * pow(sunAmt, 180.0) * 0.72;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Offline-safe procedural sky dome gradient matching FogExp2 & golden-hour directional sun. */
function SkyDome() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uZenithColor: { value: new THREE.Color('#6db4e8') },
          uHorizonColor: { value: new THREE.Color('#dfebf0') },
          uBottomColor: { value: new THREE.Color('#bfd6df') },
          uSunDir: { value: new THREE.Vector3(14, 15, 11).normalize() },
        },
      }),
    []
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh material={mat} scale={88} renderOrder={-10}>
      <sphereGeometry args={[1, 32, 20]} />
    </mesh>
  );
}

interface EcoWorldSceneProps {
  trees: ComputedTreeWorldState[];
  waterSegments: WaterSegmentRecord[];
  recyclingHub: RecyclingHubRecord;
  awarenessPavilion: AwarenessPavilionRecord;
  activeCategory: WorldCategory;
  selectedObject: SelectedWorldObject | null;
  focusRequest: { pos: [number, number, number]; target: [number, number, number]; id: number } | null;
  onSelectObject: (
    obj: SelectedWorldObject,
    focusPos: [number, number, number],
    zoomClose?: boolean
  ) => void;
  gentleMotion: boolean;
}

/**
 * Full living 3D My EcoWorld scene with OrbitControls, smooth camera transitions,
 * natural sunlit lighting, atmospheric fog, and uninterrupted world animation.
 */
export default function EcoWorldScene({
  trees,
  waterSegments,
  recyclingHub,
  awarenessPavilion,
  activeCategory,
  selectedObject,
  focusRequest,
  onSelectObject,
  gentleMotion,
}: EcoWorldSceneProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const lerpRef = useRef<{
    active: boolean;
    camEnd: THREE.Vector3;
    targetEnd: THREE.Vector3;
  }>({
    active: false,
    camEnd: new THREE.Vector3(...DEFAULT_CAMERA_POS),
    targetEnd: new THREE.Vector3(...DEFAULT_CAMERA_TARGET),
  });

  useEffect(() => {
    if (!focusRequest) return;
    lerpRef.current = {
      active: true,
      camEnd: new THREE.Vector3(...focusRequest.pos),
      targetEnd: new THREE.Vector3(...focusRequest.target),
    };
  }, [focusRequest]);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (lerpRef.current.active) {
      const alpha = 1 - Math.exp(-Math.min(rawDelta, 0.05) * 4.5);
      camera.position.lerp(lerpRef.current.camEnd, alpha);
      controls.target.lerp(lerpRef.current.targetEnd, alpha);
      controls.update();

      if (
        camera.position.distanceTo(lerpRef.current.camEnd) < 0.08 &&
        controls.target.distanceTo(lerpRef.current.targetEnd) < 0.08
      ) {
        lerpRef.current.active = false;
      }
    }

    // Prevent camera from clipping below local terrain elevation
    const minGroundY = getWorldHeight(camera.position.x, camera.position.z) + 1.15;
    if (camera.position.y < minGroundY) {
      camera.position.y = minGroundY;
    }
  });

  const selectedId = selectedObject ? selectedObject.data.id : null;

  return (
    <>
      <color attach="background" args={['#cfe2ec']} />
      <SkyDome />
      <fogExp2 attach="fog" args={['#d8e7ec', 0.0145]} />

      {/* Offline-safe procedural golden-hour sky HDRI for realistic IBL reflections on glass, water & solar panels */}
      <Environment resolution={256} frames={1} environmentIntensity={0.82}>
        {/* Zenith azure sky dome */}
        <Lightformer
          form="ring"
          intensity={1.55}
          color="#8ec7ff"
          scale={24}
          position={[0, 14, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Golden-hour sun disc */}
        <Lightformer
          form="circle"
          intensity={3.8}
          color="#ffe0a3"
          scale={6.5}
          position={[14, 10, 11]}
        />
        {/* Warm sunlit horizon band */}
        <Lightformer
          form="rect"
          intensity={1.25}
          color="#ffebc8"
          scale={[32, 6, 1]}
          position={[10, 2, -16]}
        />
        {/* Soft cloud highlight strip for crisp water & solar specular streaks */}
        <Lightformer
          form="rect"
          intensity={1.65}
          color="#f7fbff"
          scale={[18, 4.5, 1]}
          position={[-8, 9, -12]}
          rotation={[0.45, 0.3, 0]}
        />
        {/* Natural olive-emerald ground bounce */}
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#7ba361"
          scale={[30, 14, 1]}
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      {/* Cool sky-blue hemisphere bounce paired with muted meadow bounce */}
      <hemisphereLight args={['#b7dcff', '#6a8d56', 0.92]} />

      {/* Warm golden-hour key DirectionalLight with tight 2048x2048 PCFSoftShadowMap frustum */}
      <directionalLight
        position={[14, 15.5, 11.5]}
        intensity={2.45}
        color="#ffdfb0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-17.5}
        shadow-camera-right={17.5}
        shadow-camera-top={16.5}
        shadow-camera-bottom={-16.5}
        shadow-camera-near={2}
        shadow-camera-far={44}
        shadow-bias={-0.0005}
        shadow-normalBias={0.035}
        shadow-radius={2.4}
      />

      {/* Cool sky fill light sculpting shadow sides */}
      <directionalLight position={[-13, 8.5, -10]} intensity={0.72} color="#a8d5ff" />

      <ContactShadows
        position={[0, -0.36, 0]}
        opacity={0.34}
        scale={36}
        blur={2.2}
        far={10}
        frames={1}
      />

      <OrbitControls
        ref={controlsRef}
        target={DEFAULT_CAMERA_TARGET}
        enableDamping
        dampingFactor={0.06}
        minDistance={5}
        maxDistance={34}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI * 0.46}
        onStart={() => {
          lerpRef.current.active = false;
        }}
      />

      <EcoWorldAtmosphere gentleMotion={gentleMotion} />
      <EcoWorldTerrain gentleMotion={gentleMotion} onSelectObject={onSelectObject} />
      <EcoHome />
      <EcoWorldRiver
        segments={waterSegments}
        activeCategory={activeCategory}
        selectedId={selectedId}
        onSelect={onSelectObject}
        gentleMotion={gentleMotion}
      />
      <EcoWorldTrees
        trees={trees}
        activeCategory={activeCategory}
        selectedId={selectedId}
        onSelect={onSelectObject}
        gentleMotion={gentleMotion}
      />
      <EcoWorldHubs
        recyclingHub={recyclingHub}
        awarenessPavilion={awarenessPavilion}
        activeCategory={activeCategory}
        selectedId={selectedId}
        onSelect={onSelectObject}
        gentleMotion={gentleMotion}
      />

      {/* Lightweight Post-Processing: Half-res N8AO crevice shading + subtle sun-highlight Bloom + ACES */}
      <EffectComposer multisampling={0} frameBufferType={THREE.HalfFloatType}>
        <N8AO
          aoRadius={1.2}
          distanceFalloff={0.85}
          intensity={1.7}
          quality="performance"
          halfRes
          color="#1b2b1f"
        />
        <Bloom mipmapBlur luminanceThreshold={1.0} intensity={0.26} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}
