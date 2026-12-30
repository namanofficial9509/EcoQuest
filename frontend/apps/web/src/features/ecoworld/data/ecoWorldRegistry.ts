import type { SelectedWorldObject } from './ecoWorldData';

export interface WorldEntityEntry {
  id: string;
  kind: SelectedWorldObject['kind'];
  selectable: boolean;
  record: SelectedWorldObject;
  focusPos: [number, number, number];
}

/**
 * Dedicated Entity Registry mapping stable scene object IDs (treeId, waterSegmentId,
 * hubId, infrastructureId) to verified frontend activity records.
 * Decorative vegetation is intentionally EXCLUDED from this registry.
 */
export class EcoWorldEntityRegistry {
  private entries = new Map<string, WorldEntityEntry>();

  register(entry: WorldEntityEntry) {
    this.entries.set(entry.id, entry);
  }

  getById(id: string): WorldEntityEntry | undefined {
    return this.entries.get(id);
  }

  getAllSelectable(): WorldEntityEntry[] {
    return Array.from(this.entries.values()).filter((e) => e.selectable);
  }

  clear() {
    this.entries.clear();
  }
}

/** Shared pointer-drag guard so rotating the camera never triggers accidental object clicks. */
export const pointerClickGuard = {
  downX: 0,
  downY: 0,
  recordDown(x: number, y: number) {
    this.downX = x;
    this.downY = y;
  },
  isTrueClick(x: number, y: number, thresholdPx = 6): boolean {
    return Math.hypot(x - this.downX, y - this.downY) <= thresholdPx;
  },
};

