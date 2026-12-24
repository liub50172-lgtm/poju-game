import type { BatchFile, Scenario } from './types/game';

const batchModules = import.meta.glob<BatchFile>('./data/batches/*.json', {
  eager: true,
  import: 'default',
});

export const BATCH_LIST: BatchFile[] = Object.entries(batchModules)
  .sort(([pathA], [pathB]) => pathA.localeCompare(pathB))
  .map(([, mod]) => mod);

function parseCodeOrder(code: string): number {
  const num = Number(code);
  return Number.isFinite(num) ? num : Number.MAX_SAFE_INTEGER;
}

/** 自动合并所有批次 JSON 中的题目，并按编号数字顺排（支持 100+ 局扩展） */
export const ALL_SCENARIOS: Scenario[] = BATCH_LIST.flatMap((batch) => batch.scenarios).sort(
  (a, b) => {
    const diff = parseCodeOrder(a.code) - parseCodeOrder(b.code);
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  },
);

const scenarioIndex = new Map<string, Scenario>(ALL_SCENARIOS.map((sc) => [sc.id, sc]));

export function getScenarioById(id: string): Scenario | undefined {
  return scenarioIndex.get(id);
}
