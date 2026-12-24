import type { PackProgress } from '../types/game';

const STORAGE_KEY = 'poju_v1_progress';

/** 内存兜底存储，防止隐私模式/禁用 localStorage 导致崩溃 */
const memoryFallback = new Map<string, PackProgress>();

function isValidPackProgress(item: unknown): item is PackProgress {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const c = item as Partial<PackProgress>;
  return (
    typeof c.packId === 'string' &&
    typeof c.currentScenarioIndex === 'number' &&
    typeof c.currentNodeId === 'string' &&
    c.currentState !== undefined &&
    typeof c.currentState === 'object' &&
    Array.isArray(c.decisions) &&
    Array.isArray(c.completedScenarioIds) &&
    typeof c.completed === 'boolean'
  );
}

function readRawMap(): Record<string, PackProgress> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return Object.fromEntries(memoryFallback.entries());
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return Object.fromEntries(memoryFallback.entries());
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return Object.fromEntries(memoryFallback.entries());
    }
    const clean: Record<string, PackProgress> = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (isValidPackProgress(val)) {
        clean[key] = val;
        memoryFallback.set(key, val);
      }
    }
    return clean;
  } catch {
    return Object.fromEntries(memoryFallback.entries());
  }
}

function writeRawMap(map: Record<string, PackProgress>): void {
  memoryFallback.clear();
  for (const [k, v] of Object.entries(map)) {
    memoryFallback.set(k, v);
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // 忽略配额溢出或隐私模式异常，保留内存兜底
  }
}

export function loadAllProgress(): Record<string, PackProgress> {
  return readRawMap();
}

export function loadPackProgress(packId: string): PackProgress | null {
  return readRawMap()[packId] ?? null;
}

export function savePackProgress(progress: PackProgress): void {
  const map = readRawMap();
  map[progress.packId] = progress;
  writeRawMap(map);
}

export function clearPackProgress(packId: string): void {
  const map = readRawMap();
  delete map[packId];
  writeRawMap(map);
}
