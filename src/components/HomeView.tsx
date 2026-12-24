import { useMemo, useState } from 'react';
import type {
  ActiveRunState,
  Scenario,
  ScenarioFilter,
  ScenarioRecord,
} from '../types/game';
import { GRADE_META, SCENARIO_TYPE_META } from '../utils/report';

interface HomeViewProps {
  scenarios: Scenario[];
  records: Record<string, ScenarioRecord>;
  activeRun: ActiveRunState | null;
  batchCount: number;
  onStartScenario: (scenarioId: string) => void;
  onContinueActive: () => void;
  onRandomStart: () => void;
  onViewReport: () => void;
}

const PAGE_SIZE = 20;

const FILTER_OPTIONS: { key: ScenarioFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'unplayed', label: '未开启' },
  { key: 'micro_probe', label: '微观试探' },
  { key: 'single_decision', label: '单次博弈' },
  { key: 'multi_round', label: '连续博弈' },
];

export default function HomeView({
  scenarios,
  records,
  activeRun,
  batchCount,
  onStartScenario,
  onContinueActive,
  onRandomStart,
  onViewReport,
}: HomeViewProps) {
  const [filter, setFilter] = useState<ScenarioFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const completedCount = useMemo(
    () => scenarios.filter((s) => Boolean(records[s.id])).length,
    [scenarios, records],
  );
  const unplayedCount = scenarios.length - completedCount;
  const pct = scenarios.length > 0 ? Math.round((completedCount / scenarios.length) * 100) : 0;

  const countsByFilter = useMemo(() => {
    return {
      all: scenarios.length,
      unplayed: scenarios.filter((s) => !records[s.id] && activeRun?.scenarioId !== s.id).length,
      micro_probe: scenarios.filter((s) => s.type === 'micro_probe').length,
      single_decision: scenarios.filter((s) => s.type === 'single_decision').length,
      multi_round: scenarios.filter((s) => s.type === 'multi_round').length,
    };
  }, [scenarios, records, activeRun]);

  const filteredScenarios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scenarios.filter((s) => {
      if (filter === 'unplayed' && (records[s.id] || activeRun?.scenarioId === s.id)) {
        return false;
      }
      if (
        filter !== 'all' &&
        filter !== 'unplayed' &&
        s.type !== filter
      ) {
        return false;
      }
      if (q) {
        return (
          s.title.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [scenarios, records, activeRun, filter, searchQuery]);

  const visibleScenarios = useMemo(
    () => filteredScenarios.slice(0, visibleCount),
    [filteredScenarios, visibleCount],
  );
  const hasMore = visibleCount < filteredScenarios.length;

  const handleFilterChange = (next: ScenarioFilter) => {
    setFilter(next);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setVisibleCount(PAGE_SIZE);
  };

  const activeScenario = activeRun
    ? scenarios.find((s) => s.id === activeRun.scenarioId) ?? null
    : null;

  return (
    <div className="fade-in flex min-h-screen flex-col px-4 py-6">
      {/* 顶部品牌印章区 */}
      <header className="mb-5 text-center">
        <div className="mb-2.5 flex items-center justify-center gap-2.5">
          <div className="seal-badge flex h-10 w-10 items-center justify-center rounded-md text-base font-bold tracking-widest">
            破局
          </div>
          <div className="text-left">
            <h1 className="font-serif text-2xl font-bold tracking-wider text-ink">
              破局 <span className="text-sm font-normal tracking-widest text-bronze">POJU</span>
            </h1>
            <p className="text-[11px] tracking-wide text-ink-muted">
              多批次历史博弈题库 · {scenarios.length} / 200 局
            </p>
          </div>
        </div>
        <p className="mx-auto max-w-[360px] font-serif text-[13px] leading-relaxed text-ink-muted">
          隐去姓名、朝代与地名，落子前零提示。在正史处境里先作判断，再翻开原典核对代价。
        </p>
      </header>

      {/* 总进度与快捷操作 */}
      <section className="mb-4 rounded-xl border border-bronze/30 bg-card p-3.5 shadow-xs">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-ink-muted">
            已结 <strong className="font-serif text-sm text-ink">{completedCount}</strong> /{' '}
            {scenarios.length} 局
          </span>
          <span className="text-[11px] text-bronze">共自动载入 {batchCount} 个题库批次</span>
        </div>
        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-ink/8">
          <div
            className="h-full rounded-full bg-pine transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onRandomStart}
            className="flex-1 rounded-lg bg-vermilion px-3 py-2.5 text-sm font-medium text-card transition hover:opacity-92 active:scale-[0.99]"
          >
            随机开一局{unplayedCount > 0 ? `（剩 ${unplayedCount}）` : ''}
          </button>
          <button
            type="button"
            disabled={completedCount === 0}
            onClick={onViewReport}
            className={`rounded-lg border px-3.5 py-2.5 text-sm transition ${
              completedCount > 0
                ? 'border-pine/40 bg-pine/8 font-medium text-pine hover:bg-pine/14'
                : 'border-bronze/20 bg-paper text-ink-muted/60'
            }`}
          >
            战报
          </button>
        </div>

        {activeScenario && (
          <button
            type="button"
            onClick={onContinueActive}
            className="mt-2.5 flex w-full items-center justify-between rounded-lg border border-bronze/35 bg-paper px-3 py-2 text-left text-xs transition hover:border-bronze"
          >
            <span className="truncate font-serif text-ink">
              继续未完：{activeScenario.code}《{activeScenario.title}》
            </span>
            <span className="ml-2 shrink-0 font-medium text-vermilion">续局 →</span>
          </button>
        )}
      </section>

      {/* 轻量搜索框 */}
      <div className="relative mb-2.5">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="搜索盲测标题或编号（如：密语、22）"
          aria-label="搜索题目"
          className="w-full rounded-lg border border-bronze/25 bg-card px-3 py-2 pr-8 text-xs text-ink placeholder:text-ink-muted/65 focus:border-bronze focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => handleSearchChange('')}
            aria-label="清空搜索"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs text-ink-muted hover:bg-ink/6 hover:text-ink"
          >
            ×
          </button>
        )}
      </div>

      {/* 极简筛选条 */}
      <nav
        aria-label="题目筛选"
        className="mb-3.5 flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {FILTER_OPTIONS.map((item) => {
          const active = filter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleFilterChange(item.key)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs transition ${
                active
                  ? 'border-ink bg-ink text-card'
                  : 'border-bronze/25 bg-card text-ink-muted hover:border-bronze/60 hover:text-ink'
              }`}
            >
              {item.label}
              <span className={`ml-1 text-[10px] ${active ? 'text-card/80' : 'text-bronze'}`}>
                {countsByFilter[item.key]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* 平铺题目列表（每页 20 题，按编号顺排） */}
      <main className="flex flex-1 flex-col gap-2.5">
        {visibleScenarios.length === 0 ? (
          <div className="rounded-xl border border-bronze/20 bg-card/70 px-4 py-10 text-center text-sm text-ink-muted">
            当前筛选下暂无题目
          </div>
        ) : (
          <>
            {visibleScenarios.map((sc) => {
            const rec = records[sc.id];
            const isInProgress = activeRun?.scenarioId === sc.id;
            const gm = rec ? GRADE_META[rec.finalGrade] : null;
            const optionCountLabel =
              sc.type === 'multi_round' ? `${sc.nodes[0]?.round ?? 1}–3 幕` : `${sc.nodes[0]?.options.length ?? 6} 选`;

            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => (isInProgress ? onContinueActive() : onStartScenario(sc.id))}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-bronze/25 bg-card px-3.5 py-3 text-left transition hover:border-bronze/60 active:scale-[0.995]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 rounded bg-bronze/12 px-1.5 py-0.5 font-sans text-[11px] font-medium tabular-nums text-bronze">
                      {sc.code}
                    </span>
                    <span className="truncate font-serif text-[15px] font-bold text-ink">
                      《{sc.title}》
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-ink-muted">
                    <span>{SCENARIO_TYPE_META[sc.type]}</span>
                    <span className="text-bronze/50">·</span>
                    <span>{sc.type === 'multi_round' ? '连续 3 幕' : optionCountLabel}</span>
                    {rec && (
                      <>
                        <span className="text-bronze/50">·</span>
                        <span className="truncate text-bronze">
                          {rec.hitHistorical ? '契合史实' : '已揭晓原典'}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  {isInProgress ? (
                    <span className="rounded border border-vermilion/40 bg-vermilion/8 px-2 py-0.5 text-[11px] font-medium text-vermilion">
                      进行中
                    </span>
                  ) : gm ? (
                    <span
                      className="rounded px-2 py-0.5 text-[11px] font-medium"
                      style={{
                        color: gm.color,
                        backgroundColor: gm.bg,
                        border: `1px solid ${gm.border}`,
                      }}
                    >
                      {gm.shortLabel}
                    </span>
                  ) : (
                    <span className="rounded border border-bronze/20 bg-paper px-2 py-0.5 text-[11px] text-ink-muted">
                      待局
                    </span>
                  )}
                </div>
              </button>
            );
          })}
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="mt-1 w-full rounded-xl border border-bronze/30 bg-card py-2.5 text-xs font-medium text-ink transition hover:border-bronze active:scale-[0.995]"
              >
                加载更多（已显示 {visibleScenarios.length} / {filteredScenarios.length} 局）
              </button>
            )}
          </>
        )}
      </main>

      <footer className="mt-7 text-center text-[11px] leading-relaxed text-ink-muted/80">
        <p>纯静态网页 · 进度仅保存在当前浏览器 localStorage</p>
        <p className="mt-0.5 text-bronze/80">每次入局选项自动 Fisher-Yates 洗牌</p>
      </footer>
    </div>
  );
}
