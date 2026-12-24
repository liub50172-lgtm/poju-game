import type {
  ActiveRunState,
  DecisionRecord,
  LibraryProgress,
  ScenarioRecord,
} from '../types/game';

const STORAGE_KEY_V2 = 'poju_v2_library';
const LEGACY_STORAGE_KEY_V1 = 'poju_v1_progress';

const LEGACY_ID_MAP: Record<string, string> = {
  sc_02_banquet_escape: 'sc_05_banquet_escape',
};

let memoryFallback: LibraryProgress | null = null;

function createEmptyProgress(): LibraryProgress {
  return {
    records: {},
    activeRun: null,
    updatedAt: Date.now(),
  };
}

function isValidRecord(val: unknown): val is ScenarioRecord {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const r = val as Partial<ScenarioRecord>;
  return (
    typeof r.scenarioId === 'string' &&
    typeof r.finalGrade === 'string' &&
    Array.isArray(r.decisions) &&
    typeof r.completedAt === 'number'
  );
}

function isValidActiveRun(val: unknown): val is ActiveRunState {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const a = val as Partial<ActiveRunState>;
  return (
    typeof a.scenarioId === 'string' &&
    (a.lastView === 'play' || a.lastView === 'reveal') &&
    typeof a.currentNodeId === 'string' &&
    a.currentState !== undefined &&
    typeof a.currentState === 'object' &&
    Array.isArray(a.decisions)
  );
}

/**
 * 自动从旧版 poju_v1_progress 无损迁移已游玩记录，不丢失任何 localStorage 进度
 */
function migrateFromLegacyV1(): LibraryProgress | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;

    const migrated = createEmptyProgress();
    for (const packProg of Object.values(parsed)) {
      if (!packProg || typeof packProg !== 'object') continue;
      const p = packProg as {
        decisions?: DecisionRecord[];
        completedScenarioIds?: string[];
        updatedAt?: number;
      };
      const decisions = Array.isArray(p.decisions) ? p.decisions : [];
      const doneIds = Array.isArray(p.completedScenarioIds) ? p.completedScenarioIds : [];

      for (const oldId of doneIds) {
        const mappedId = LEGACY_ID_MAP[oldId] ?? oldId;
        const scDecs = decisions
          .filter((d) => d && (d.scenarioId === oldId || d.scenarioId === mappedId))
          .map((d) => ({ ...d, scenarioId: mappedId }));
        const last = scDecs[scDecs.length - 1];
        if (!last) continue;
        migrated.records[mappedId] = {
          scenarioId: mappedId,
          finalGrade: last.grade,
          hitHistorical: scDecs.every((d) => d.isHistorical),
          decisions: scDecs,
          completedAt: last.timestamp || p.updatedAt || Date.now(),
        };
      }
    }

    if (Object.keys(migrated.records).length > 0) {
      migrated.updatedAt = Date.now();
      saveLibraryProgress(migrated);
      return migrated;
    }
    return null;
  } catch {
    return null;
  }
}

export function loadLibraryProgress(): LibraryProgress {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY_V2);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LibraryProgress>;
        if (parsed && typeof parsed === 'object' && parsed.records && typeof parsed.records === 'object') {
          const cleanRecords: Record<string, ScenarioRecord> = {};
          for (const [id, rec] of Object.entries(parsed.records)) {
            if (isValidRecord(rec)) {
              cleanRecords[id] = rec;
            }
          }
          const clean: LibraryProgress = {
            records: cleanRecords,
            activeRun: isValidActiveRun(parsed.activeRun) ? parsed.activeRun : null,
            updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
          };
          memoryFallback = clean;
          return clean;
        }
      }
    }
  } catch {
    if (memoryFallback) return memoryFallback;
  }

  const migrated = migrateFromLegacyV1();
  if (migrated) {
    memoryFallback = migrated;
    return migrated;
  }

  if (memoryFallback) return memoryFallback;
  return createEmptyProgress();
}

export function saveLibraryProgress(progress: LibraryProgress): void {
  memoryFallback = progress;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(progress));
    }
  } catch {
    // 忽略配额溢出或隐私模式禁用异常
  }
}

export function clearLibraryProgress(): void {
  memoryFallback = createEmptyProgress();
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY_V2);
    }
  } catch {
    // ignore
  }
}
