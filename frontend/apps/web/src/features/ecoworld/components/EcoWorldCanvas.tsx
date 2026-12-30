import { Component, type ReactNode, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { BookOpen, Droplets, Recycle, Sprout, Sun, TreePine, Wind } from 'lucide-react';
import EcoWorldScene, { DEFAULT_CAMERA_POS } from './EcoWorldScene';
import {
  MOCK_INFRASTRUCTURE,
  type AwarenessPavilionRecord,
  type ComputedTreeWorldState,
  type RecyclingHubRecord,
  type SelectedWorldObject,
  type WaterSegmentRecord,
  type WorldCategory,
} from '../data/ecoWorldData';

class WorldErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function hasWebGLSupport(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

interface EcoWorldCanvasProps {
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
}

/** Interactive lightweight 2D fallback shown only if WebGL is unavailable or context is lost. */
function EcoWorldFallback({
  trees,
  waterSegments,
  recyclingHub,
  awarenessPavilion,
  onSelectObject,
}: Pick<
  EcoWorldCanvasProps,
  'trees' | 'waterSegments' | 'recyclingHub' | 'awarenessPavilion' | 'onSelectObject'
>) {
  return (
    <div className="h-full w-full overflow-y-auto bg-gradient-to-b from-[#d8f3ff] via-[#e6f8ee] to-[#d9f2e4] px-4 pb-28 pt-28 sm:px-8">
      <div className="mx-auto max-w-[1080px] space-y-5">
        <div className="rounded-2xl border border-[#b7dec4] bg-white/90 p-4 text-center shadow-sm backdrop-blur-md">
          <p className="text-[14px] font-extrabold text-[#0c2620]">
            Interactive 2D World Overview (WebGL Unavailable)
          </p>
          <p className="mt-0.5 text-[12px] text-[#4a656a]">
            Click any verified asset below to inspect your EcoWorld records and growth milestones.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {trees.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectObject({ kind: 'tree', data: t }, t.worldPos)}
              className="flex items-start gap-3 rounded-2xl border border-[#cde4d5] bg-white p-4 text-left shadow-sm hover:border-[#16a34a]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
                {t.stage === 'pending' || t.stage === 'seed' || t.stage === 'sprout' ? (
                  <Sprout className="h-5 w-5" />
                ) : (
                  <TreePine className="h-5 w-5" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-extrabold text-[#0d2329]">{t.label}</p>
                <p className="text-[11.5px] font-semibold text-[#15803d]">{t.stageLabel}</p>
                <p className="text-[11px] text-[#526c70]">
                  {t.species} &bull; {t.daysAlive} days
                </p>
              </div>
            </button>
          ))}

          {waterSegments.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => onSelectObject({ kind: 'water', data: w }, w.worldCenter)}
              className="flex items-start gap-3 rounded-2xl border border-[#bae6fd] bg-white p-4 text-left shadow-sm hover:border-[#0284c7]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0284c7]">
                <Droplets className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[13.5px] font-extrabold text-[#0d2329]">{w.name}</p>
                <p className="text-[11.5px] font-semibold text-[#0369a1]">
                  {w.restorationPct}% Restored
                </p>
                <p className="text-[11px] text-[#526c70]">{w.wasteRemovedKg} kg verified waste</p>
              </div>
            </button>
          ))}

          <button
            type="button"
            onClick={() =>
              onSelectObject({ kind: 'recycling', data: recyclingHub }, recyclingHub.worldPos)
            }
            className="flex items-start gap-3 rounded-2xl border border-[#cde4d5] bg-white p-4 text-left shadow-sm hover:border-[#15803d]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
              <Recycle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[13.5px] font-extrabold text-[#0d2329]">{recyclingHub.name}</p>
              <p className="text-[11.5px] font-semibold text-[#15803d]">
                {recyclingHub.totalRecycledKg} kg Recycled
              </p>
              <p className="text-[11px] text-[#526c70]">{recyclingHub.tierLabel}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              onSelectObject(
                { kind: 'awareness', data: awarenessPavilion },
                awarenessPavilion.worldPos
              )
            }
            className="flex items-start gap-3 rounded-2xl border border-[#fde68a] bg-white p-4 text-left shadow-sm hover:border-[#d97706]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fef3c7] text-[#b45309]">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[13.5px] font-extrabold text-[#0d2329]">
                {awarenessPavilion.name}
              </p>
              <p className="text-[11.5px] font-semibold text-[#b45309]">
                {awarenessPavilion.peopleReached} People Reached
              </p>
              <p className="text-[11px] text-[#526c70]">
                {awarenessPavilion.verifiedCampaigns} verified campaigns
              </p>
            </div>
          </button>

          {MOCK_INFRASTRUCTURE.map((inf) => (
            <button
              key={inf.id}
              type="button"
              onClick={() => onSelectObject({ kind: 'infrastructure', data: inf }, inf.worldPos)}
              className="flex items-start gap-3 rounded-2xl border border-[#d6e4ec] bg-white p-4 text-left shadow-sm hover:border-[#0284c7]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0369a1]">
                {inf.type === 'Wind Energy' ? (
                  <Wind className="h-5 w-5" />
                ) : (
                  <Sun className="h-5 w-5" />
                )}
              </span>
              <div>
                <p className="text-[13.5px] font-extrabold text-[#0d2329]">{inf.name}</p>
                <p className="text-[11.5px] font-semibold text-[#0369a1]">{inf.outputLabel}</p>
                <p className="text-[11px] text-[#526c70]">{inf.location}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Adaptive 3D Canvas wrapper with WebGL detection, error boundary & reduced-motion support. */
export default function EcoWorldCanvas(props: EcoWorldCanvasProps) {
  const [webGLOk, setWebGLOk] = useState(true);
  const [gentleMotion, setGentleMotion] = useState(false);

  useEffect(() => {
    setWebGLOk(hasWebGLSupport());
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setGentleMotion(true);
    }
  }, []);

  const fallback = <EcoWorldFallback {...props} />;

  if (!webGLOk) return fallback;

  return (
    <WorldErrorBoundary fallback={fallback}>
      <div className="h-full w-full">
        <Canvas
          shadows="soft"
          dpr={[1, typeof window !== 'undefined' && window.innerWidth < 768 ? 1.5 : 2]}
          camera={{ position: DEFAULT_CAMERA_POS, fov: 42, near: 0.2, far: 110 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              (ev) => {
                ev.preventDefault();
                setWebGLOk(false);
              },
              { once: true }
            );
          }}
        >
          <EcoWorldScene {...props} gentleMotion={gentleMotion} />
        </Canvas>
      </div>
    </WorldErrorBoundary>
  );
}
