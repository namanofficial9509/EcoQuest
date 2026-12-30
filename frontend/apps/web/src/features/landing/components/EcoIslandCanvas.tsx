import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import IslandEnvironment from './IslandEnvironment';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: (errorMessage: string) => ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'WebGL initialization error' };
  }

  componentDidCatch(error: Error) {
    console.error('[EcoQuest 3D] Render error caught by boundary:', error);
  }

  render() {
    if (this.state.hasError) return this.props.fallback(this.state.errorMessage);
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function EcoIslandFallback({ reason }: { reason?: string }) {
  return (
    <div className="relative flex h-[400px] w-full flex-col items-center justify-center sm:h-[480px] lg:h-[560px]">
      <img
        src="/images/eco-island-fallback.jpg"
        alt="EcoQuest Floating Eco-Island"
        className="max-h-[460px] w-full object-contain md:max-h-[530px]"
        style={{
          maskImage: 'radial-gradient(ellipse 68% 66% at 50% 50%, black 42%, transparent 94%)',
          WebkitMaskImage: 'radial-gradient(ellipse 68% 66% at 50% 50%, black 42%, transparent 94%)',
        }}
      />
      {reason && (
        <span className="mt-2 rounded-full bg-white/80 px-3 py-1 text-[11px] text-[#4c666b]">
          3D preview unavailable: {reason}
        </span>
      )}
    </div>
  );
}

/**
 * Live interactive 3D Floating Eco-Globe Canvas:
 * - Seamless edge-feathered radial mask eliminates ANY rectangular canvas seam.
 * - Soft atmospheric fog gives aerial perspective & natural depth.
 * - Transparent WebGL canvas floating over a luminous sky halo.
 */
export default function EcoIslandCanvas() {
  const [hasWebGL, setHasWebGL] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [gentleMotion, setGentleMotion] = useState(false);

  const dragStateRef = useRef({
    isDragging: false,
    velocityY: 0,
    velocityX: 0,
    rotY: -0.2,
    rotX: 0.05,
    resumeCooldown: 0,
  });

  const lastPointerRef = useRef({ x: 0, y: 0, time: 0 });

  useEffect(() => {
    if (!detectWebGLSupport()) {
      setHasWebGL(false);
    }
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setGentleMotion(true);
    }
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    dragStateRef.current.isDragging = true;
    dragStateRef.current.velocityX = 0;
    dragStateRef.current.velocityY = 0;
    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    setIsDraggingUI(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDragging) return;
    const now = performance.now();
    const dt = Math.max(8, now - lastPointerRef.current.time) / 1000;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;

    const sens = 0.0085;
    dragStateRef.current.rotY += dx * sens;
    dragStateRef.current.rotX = THREE.MathUtils.clamp(
      dragStateRef.current.rotX + dy * 0.004,
      -0.24,
      0.32
    );

    dragStateRef.current.velocityY = ((dx * sens) / dt) * 0.35;
    dragStateRef.current.velocityX = ((dy * 0.004) / dt) * 0.22;
    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDragging) return;
    dragStateRef.current.isDragging = false;
    dragStateRef.current.resumeCooldown = 0.65;
    setIsDraggingUI(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }
  }, []);

  if (!hasWebGL) {
    return <EcoIslandFallback reason="WebGL is disabled in this browser" />;
  }
  if (contextLost) {
    return <EcoIslandFallback reason="WebGL context was lost" />;
  }

  return (
    <CanvasErrorBoundary fallback={(msg) => <EcoIslandFallback reason={msg} />}>
      <div
        className={`relative h-[400px] w-full select-none touch-pan-y sm:h-[470px] lg:-mx-6 lg:h-[560px] lg:w-[calc(100%+3rem)] xl:h-[600px] ${
          isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label="Interactive 3D Floating Eco-Globe. Drag to rotate."
        role="img"
      >
        {/* Ultra-soft feathered canvas wrapper so clouds melt smoothly with zero box edge */}
        <div
          className="h-full w-full"
          style={{
            maskImage: 'radial-gradient(ellipse 88% 88% at 50% 48%, black 62%, transparent 99%)',
            WebkitMaskImage: 'radial-gradient(ellipse 88% 88% at 50% 48%, black 62%, transparent 99%)',
          }}
        >
          <Canvas
            shadows="soft"
            dpr={[1, 2]}
            camera={{ position: [0.22, 2.32, 11.2], fov: 39, near: 0.1, far: 80 }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
              const canvas = gl.domElement;
              const onLost = (ev: Event) => {
                ev.preventDefault();
                setContextLost(true);
              };
              canvas.addEventListener('webglcontextlost', onLost, { once: true });
            }}
            style={{ background: 'transparent' }}
          >
            {/* Subtle aerial perspective fog matching the soft sky mint palette */}
            <fog attach="fog" args={['#eef9f7', 13, 30]} />

            {/* Procedural HDRI-style Environment using local Lightformers */}
            <Environment resolution={128} frames={1} environmentIntensity={0.72}>
              <Lightformer
                form="ring"
                intensity={1.75}
                color="#e6f7ff"
                scale={16}
                position={[0, 10, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              />
              <Lightformer
                form="circle"
                intensity={2.9}
                color="#fff6dd"
                scale={6.5}
                position={[8, 7, 8]}
              />
              <Lightformer
                form="rect"
                intensity={1.15}
                color="#d8f5ea"
                scale={[18, 9, 1]}
                position={[-6, -4, 4]}
              />
            </Environment>

            {/* Bright natural sky-to-cloud bounce hemisphere illumination */}
            <hemisphereLight args={['#ebf8ff', '#a8d1a2', 1.05]} />

            {/* Soft golden key sunlight */}
            <directionalLight
              position={[7.5, 11.5, 6.5]}
              intensity={1.82}
              color="#fff6df"
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-camera-left={-5}
              shadow-camera-right={5}
              shadow-camera-top={5}
              shadow-camera-bottom={-5}
              shadow-camera-near={1}
              shadow-camera-far={28}
              shadow-bias={-0.0004}
              shadow-normalBias={0.03}
            />

            {/* Cool airy sky fill & soft cloud-bounce under-light */}
            <directionalLight position={[-6.5, 4.5, -5.5]} intensity={0.78} color="#c4ebff" />
            <directionalLight position={[0, -6, 5]} intensity={0.62} color="#e2f2ff" />

            <IslandEnvironment dragStateRef={dragStateRef} gentleMotion={gentleMotion} />

            {/* Subtle alpha-safe Bloom + ACES Filmic Tone Mapping post-processing */}
            <EffectComposer multisampling={0} frameBufferType={THREE.HalfFloatType}>
              <Bloom mipmapBlur luminanceThreshold={0.96} intensity={0.22} />
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            </EffectComposer>
          </Canvas>
        </div>

        {/* Subtle interactive badge */}
        <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/85 bg-white/75 px-3.5 py-1 text-[11px] font-semibold text-[#1c5c43] shadow-sm backdrop-blur-md">
          Interactive 3D Globe · Drag to rotate
        </div>
      </div>
    </CanvasErrorBoundary>
  );
}
