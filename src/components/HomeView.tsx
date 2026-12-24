import type { Pack, PackProgress } from '../types/game';
import { SCENARIO_TYPE_META } from '../utils/report';

interface HomeViewProps {
  packs: Pack[];
  progressMap: Record<string, PackProgress>;
  onStartPack: (packId: string) => void;
  onContinuePack: (packId: string) => void;
  onViewReport: (packId: string) => void;
  onRestartPack: (packId: string) => void;
}

export default function HomeView({
  packs,
  progressMap,
  onStartPack,
  onContinuePack,
  onViewReport,
  onRestartPack,
}: HomeViewProps) {
  return (
    <div className="fade-in flex min-h-screen flex-col px-4 py-8">
      {/* 顶部品牌印章区 */}
      <header className="mb-7 text-center">
        <div className="mb-4 flex items-center justify-center gap-3">
          <div className="seal-badge flex h-11 w-11 items-center justify-center rounded-md text-lg font-bold tracking-widest">
            破局
          </div>
          <div className="text-left">
            <h1 className="font-serif text-2xl font-bold tracking-wider text-ink">
              破局 <span className="text-base font-normal tracking-widest text-bronze">POJU</span>
            </h1>
            <p className="text-xs tracking-wide text-ink-muted">多类型历史博弈内容引擎</p>
          </div>
        </div>
        <p className="mx-auto max-w-[360px] font-serif text-sm leading-relaxed text-ink-muted">
          隐去姓名、朝代与地名，落子前零提示。在正史处境里先做判断，再翻开原典核对代价。
        </p>
      </header>

      {/* 分隔细线 */}
      <div className="mb-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-bronze/25" />
        <span className="text-xs tracking-[0.25em] text-bronze">选卷大厅</span>
        <div className="h-px flex-1 bg-bronze/25" />
      </div>

      {/* 专题卷列表 */}
      <main className="flex flex-1 flex-col gap-4">
        {packs.map((pack) => {
          const prog = progressMap[pack.id];
          const doneCount = prog ? prog.completedScenarioIds.length : 0;
          const totalCount = pack.scenarios.length;
          const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
          const isCompleted = Boolean(prog?.completed);
          const hasStarted = Boolean(prog && (prog.decisions.length > 0 || doneCount > 0));
          const uniqueTypes = Array.from(new Set(pack.scenarios.map((s) => s.type)));

          return (
            <article
              key={pack.id}
              className="relative overflow-hidden rounded-xl border border-bronze/30 bg-card p-5 shadow-xs"
            >
              {/* 右上角卷标小印 */}
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded border border-vermilion/35 bg-vermilion/8 px-2 py-0.5 text-[11px] font-medium text-vermilion">
                  {pack.difficulty === 'intro' ? '新手入门 · 半熟半冷' : '进阶深水 · 纯冷门'}
                </span>
                {uniqueTypes.map((t) => (
                  <span
                    key={t}
                    className="rounded border border-bronze/30 bg-paper px-2 py-0.5 text-[11px] text-ink-muted"
                  >
                    {SCENARIO_TYPE_META[t]}
                  </span>
                ))}
              </div>

              <h2 className="font-serif text-lg font-bold leading-snug text-ink">{pack.title}</h2>
              <p className="mt-0.5 text-xs text-bronze">{pack.subtitle}</p>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">{pack.description}</p>

              {/* 样题清单简览 */}
              <div className="mt-4 space-y-1.5 border-t border-bronze/15 pt-3">
                {pack.scenarios.map((sc) => {
                  const finished = prog?.completedScenarioIds.includes(sc.id) ?? false;
                  return (
                    <div
                      key={sc.id}
                      className="flex items-center justify-between text-xs text-ink-muted"
                    >
                      <span className="font-serif text-ink">
                        <span className="mr-1.5 font-sans text-[11px] text-bronze">{sc.code}</span>
                        《{sc.title}》
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="text-[11px]">{SCENARIO_TYPE_META[sc.type]}</span>
                        <span
                          className={
                            finished
                              ? 'rounded bg-pine/12 px-1.5 py-0.5 text-[10px] font-medium text-pine'
                              : 'rounded bg-ink/6 px-1.5 py-0.5 text-[10px] text-ink-muted'
                          }
                        >
                          {finished ? '已结' : '待局'}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* 进度条 */}
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-[11px] text-ink-muted">
                  <span>推演进度</span>
                  <span className="font-medium text-ink">
                    {doneCount} / {totalCount} 局
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/8">
                  <div
                    className="h-full rounded-full bg-pine transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="mt-4 flex flex-wrap gap-2">
                {isCompleted ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onViewReport(pack.id)}
                      className="flex-1 rounded-lg bg-pine px-4 py-2.5 text-sm font-medium text-card transition hover:opacity-90 active:scale-[0.99]"
                    >
                      查看整卷战报
                    </button>
                    <button
                      type="button"
                      onClick={() => onRestartPack(pack.id)}
                      className="rounded-lg border border-bronze/35 bg-paper px-4 py-2.5 text-sm text-ink transition hover:border-bronze"
                    >
                      重玩
                    </button>
                  </>
                ) : hasStarted ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onContinuePack(pack.id)}
                      className="flex-1 rounded-lg bg-vermilion px-4 py-2.5 text-sm font-medium text-card transition hover:opacity-90 active:scale-[0.99]"
                    >
                      继续推演
                    </button>
                    <button
                      type="button"
                      onClick={() => onRestartPack(pack.id)}
                      className="rounded-lg border border-bronze/35 bg-paper px-4 py-2.5 text-sm text-ink-muted transition hover:text-ink"
                    >
                      重置
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartPack(pack.id)}
                    className="w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-card transition hover:bg-ink/90 active:scale-[0.99]"
                  >
                    开卷读局
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </main>

      {/* 页脚说明 */}
      <footer className="mt-8 text-center text-[11px] leading-relaxed text-ink-muted/80">
        <p>纯静态网页 · 进度仅保存在当前浏览器 localStorage</p>
        <p className="mt-0.5 text-bronze/80">零提示盲测 · 原典防幻觉 · 禁用爽文腔</p>
      </footer>
    </div>
  );
}
