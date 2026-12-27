/**
 * Pure TypeScript SemesterPack registry for G1–G3 (g1s1–g3s2).
 * ZERO React dependencies.
 */
import type { SemesterId, SemesterPack, SemesterStorageSlot } from './types';
import { G1S1_PACK } from './packs/g1s1Pack';
import { G1S2_PACK } from './packs/g1s2Pack';
import { G2_G3_ROADMAP_PACKS } from './packs/g2g3RoadmapPacks';
import {
  ALL_SEMESTER_STORAGE_SLOTS,
  resolveActiveSemesterId,
  resolveSemesterStorageKey,
} from './semesterStorage';

export { resolveActiveSemesterId };

export const SEMESTER_PACKS: readonly SemesterPack[] = [
  G1S1_PACK,
  G1S2_PACK,
  ...G2_G3_ROADMAP_PACKS,
] as const;

export function getSemesterPack(id: SemesterId): SemesterPack {
  const found = SEMESTER_PACKS.find((pack) => pack.id === id);
  if (!found) {
    throw new Error(`Unknown SemesterId: ${id}`);
  }
  return found;
}

export function getActiveSemesterPacks(): readonly SemesterPack[] {
  return SEMESTER_PACKS.filter((pack) => pack.status === 'active');
}

export function getSemesterStorageKeys(
  id: SemesterId,
): Readonly<Record<SemesterStorageSlot, string>> {
  const keys = {} as Record<SemesterStorageSlot, string>;
  for (const slot of ALL_SEMESTER_STORAGE_SLOTS) {
    keys[slot] = resolveSemesterStorageKey(id, slot);
  }
  return keys;
}
