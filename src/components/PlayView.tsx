import { useEffect, useState } from 'react';
import type { DisplayOption, Scenario, ScenarioNode } from '../types/game';
import { SCENARIO_TYPE_META } from '../utils/report';

interface PlayViewProps {
  scenarioIndex: number;
  totalScenarios: number;
  scenario: Scenario;
  node: ScenarioNode;
  displayOptions: DisplayOption[];
  currentState: Record<string, number>;
  lastStateDelta: Record<string, number>;
  onSelectOption: (optionId: string) => void;
  onBackHome: () => void;
}

export default function PlayView({
  scenarioIndex,
  totalScenarios,
  scenario,
  node,
  displayOptions,
  currentState,
  lastStateDelta,
  onSelectOption,
  onBackHome,
}: PlayViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [scenario.id, node.id]);

  const stateEntries = scenario.initial_state ? Object.entries(scenario.initial_state) : [];

  return (
    <div className="fade-in flex min-h-screen flex-col px-4 py-5 pb-28">
      {/* 顶栏 */}
      <header className="mb-4 flex items-center justify-between gap-2 border-b border-bronze/20 pb-3">
        <button
          type="button"
          onClick={onBackHome}
          className="rounded border border-bronze/30 bg-card px-2.5 py-1 text-xs text-ink-muted transition hover:text-ink"
        >
          ← 返回大厅
        </button>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded bg-bronze/12 px-2 py-0.5 text-[11px] font-medium text-bronze">
            {SCENARIO_TYPE_META[scenario.type]}
          </span>
          <span className="font-serif text-ink-muted">
            第 {scenarioIndex + 1}/{totalScenarios} 局
          </span>
        </div>
      </header>

      {/* 标题与幕次 */}
      <section className="mb-4">
        <div className="mb-1 flex items-center gap-2">
          <span className="seal-badge rounded-xs px-1.5 py-0.5 text-[10px] tracking-widest">
            局{scenario.code}
          </span>
          {node.stage_label && (
            <span className="text-xs tracking-wide text-bronze">{node.stage_label}</span>
          )}
        </div>
        <h2 className="font-serif text-2xl font-bold tracking-wide text-ink">
          《{scenario.title}》
        </h2>
      </section>

      {/* 连续博弈状态条 */}
      {stateEntries.length > 0 && (
        <section
          aria-label="当前局势状态"
          className="mb-4 grid grid-cols-2 gap-2.5 rounded-xl border border-bronze/25 bg-card p-3"
        >
          {stateEntries.map(([key, def]) => {
            const val = currentState[key] ?? def.value;
            const pct = Math.max(0, Math.min(100, ((val - def.min) / (def.max - def.min)) * 100));
            const delta = lastStateDelta[key];
            const isDanger = def.inverse ? val >= 70 : val <= 30;
            const barColor = isDanger
              ? '#A62C2B'
              : def.inverse
                ? val >= 45
                  ? '#8C6D46'
                  : '#2A5B4C'
                : '#2A5B4C';

            return (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{def.label}</span>
                  <span className="flex items-center gap-1 tabular-nums">
                    {typeof delta === 'number' && delta !== 0 && (
                      <span
                        className="text-[10px] font-medium"
                        style={{
                          color: def.inverse
                            ? delta > 0
                              ? '#A62C2B'
                              : '#2A5B4C'
                            : delta > 0
                              ? '#2A5B4C'
                              : '#A62C2B',
                        }}
                      >
                        {delta > 0 ? `+${delta}` : delta}
                      </span>
                    )}
                    <span className="font-serif text-sm font-bold text-ink">{val}</span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* 处境卡片（衬线体） */}
      <section className="mb-4 rounded-xl border border-bronze/25 bg-card p-4 shadow-xs">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-3.5 w-1 rounded-full bg-bronze" />
          <h3 className="text-xs font-semibold tracking-widest text-bronze">处境</h3>
        </div>
        <p className="font-serif text-[15px] leading-[1.85] text-ink">{node.situation}</p>
      </section>

      {/* 严格 2 条征兆 */}
      <section className="mb-5 space-y-2.5">
        <div className="flex items-center gap-2 px-0.5">
          <span className="text-xs font-semibold tracking-widest text-ink-muted">征兆</span>
          <div className="h-px flex-1 bg-bronze/20" />
        </div>
        {node.omens.map((omen, idx) => (
          <div
            key={omen.title}
            className="rounded-lg border border-bronze/20 bg-card/85 px-3.5 py-3"
          >
            <div className="mb-1 flex items-center gap-2">
              <span className="rounded bg-ink/8 px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                {idx === 0 ? '征兆一' : '征兆二'}
              </span>
              <h4 className="font-serif text-sm font-semibold text-ink">{omen.title}</h4>
            </div>
            <p className="text-[12.5px] leading-relaxed text-ink-muted">{omen.detail}</p>
          </div>
        ))}
      </section>

      {/* 落子前零提示选项区：仅显示序号（A-G）与纯动作/原话文案 */}
      <section aria-label="可选行动" className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-xs font-semibold tracking-widest text-ink-muted">择一落子</span>
          <span className="text-[11px] text-bronze">落子前无提示</span>
        </div>

        {displayOptions.map(({ option: opt, label }) => {
          const isSelected = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedId(opt.id)}
              aria-pressed={isSelected}
              className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3.5 text-left transition ${
                isSelected
                  ? 'border-vermilion bg-vermilion/6 shadow-xs'
                  : 'border-bronze/25 bg-card hover:border-bronze/55'
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs font-bold transition ${
                  isSelected
                    ? 'bg-vermilion text-card'
                    : 'border border-bronze/35 bg-paper text-bronze'
                }`}
              >
                {label}
              </span>
              <span className="text-[14px] leading-relaxed text-ink">{opt.text}</span>
            </button>
          );
        })}
      </section>

      {/* 底部固定确认栏 */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[460px] border-t border-bronze/20 bg-paper/95 px-4 py-3 backdrop-blur-xs">
        <button
          type="button"
          disabled={!selectedId}
          onClick={() => selectedId && onSelectOption(selectedId)}
          className={`w-full rounded-lg px-4 py-3 text-sm font-medium tracking-wider transition ${
            selectedId
              ? 'bg-vermilion text-card hover:opacity-92 active:scale-[0.99]'
              : 'bg-ink/12 text-ink-muted'
          }`}
        >
          {selectedId ? '落子定局' : '请先选择一项动作或应答'}
        </button>
      </div>
    </div>
  );
}
