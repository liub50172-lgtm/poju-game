import { useEffect, useState } from 'react';
import type { DisplayOption, OptionItem, Scenario, ScenarioNode } from '../types/game';
import { GRADE_META, SCENARIO_TYPE_META } from '../utils/report';

interface RevealViewProps {
  scenario: Scenario;
  node: ScenarioNode;
  displayOptions: DisplayOption[];
  chosenOption: OptionItem;
  stateDelta?: Record<string, number>;
  isScenarioEnd: boolean;
  onNext: () => void;
  onRandomNext: () => void;
  onBackHome: () => void;
}

export default function RevealView({
  scenario,
  node,
  displayOptions,
  chosenOption,
  stateDelta,
  isScenarioEnd,
  onNext,
  onRandomNext,
  onBackHome,
}: RevealViewProps) {
  const [showOthers, setShowOthers] = useState(false);

  useEffect(() => {
    setShowOthers(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [scenario.id, node.id, chosenOption.id]);

  const gradeMeta = GRADE_META[chosenOption.result.grade];
  const chosenLetter =
    displayOptions.find((item) => item.option.id === chosenOption.id)?.label ?? '?';

  const otherOptions = displayOptions
    .filter((item) => item.option.id !== chosenOption.id)
    .map((item) => ({ opt: item.option, letter: item.label }));

  const deltaEntries =
    stateDelta && scenario.initial_state
      ? Object.entries(stateDelta).filter(([, v]) => v !== 0)
      : [];

  const nextButtonLabel = !isScenarioEnd
    ? `进入下一幕（第 ${node.round + 1} 幕）`
    : '返回大厅选局';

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
          <span className="font-serif text-ink-muted">编号 {scenario.code} · 复盘</span>
        </div>
      </header>

      {/* 结局评级与所选动作 */}
      <section
        className="mb-4 rounded-xl border p-4"
        style={{
          backgroundColor: '#FCF9F2',
          borderColor: gradeMeta.border,
        }}
      >
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <span
            className="rounded px-2 py-0.5 text-xs font-semibold"
            style={{
              color: gradeMeta.color,
              backgroundColor: gradeMeta.bg,
              border: `1px solid ${gradeMeta.border}`,
            }}
          >
            {gradeMeta.label}
          </span>
          {chosenOption.is_historical && (
            <span className="rounded border border-vermilion/40 bg-vermilion/8 px-2 py-0.5 text-[11px] font-medium text-vermilion">
              契合正史选择
            </span>
          )}
          <span className="text-[11px] text-bronze">你选了 {chosenLetter}</span>
        </div>

        <h2 className="font-serif text-xl font-bold leading-snug text-ink">
          {chosenOption.result.summary_tag}
        </h2>
        <p className="mt-2 rounded-lg bg-paper px-3 py-2 text-[13px] leading-relaxed text-ink-muted">
          “{chosenOption.text}”
        </p>

        {/* 连续博弈状态变动 */}
        {deltaEntries.length > 0 && scenario.initial_state && (
          <div className="mt-3 flex flex-wrap gap-2 border-t border-bronze/15 pt-2.5">
            {deltaEntries.map(([key, val]) => {
              const def = scenario.initial_state?.[key];
              if (!def) return null;
              const isBad = def.inverse ? val > 0 : val < 0;
              return (
                <span
                  key={key}
                  className="rounded px-2 py-0.5 text-xs font-medium tabular-nums"
                  style={{
                    color: isBad ? '#A62C2B' : '#2A5B4C',
                    backgroundColor: isBad ? 'rgba(166,44,43,0.09)' : 'rgba(42,91,76,0.10)',
                  }}
                >
                  {def.label} {val > 0 ? `+${val}` : val}
                </span>
              );
            })}
          </div>
        )}
      </section>

      {/* 四块克制拆解 */}
      <section className="mb-4 space-y-3">
        <div className="rounded-xl border border-bronze/25 bg-card p-4">
          <h3 className="mb-1.5 text-xs font-semibold tracking-widest text-bronze">即时下场</h3>
          <p className="font-serif text-[14.5px] leading-[1.8] text-ink">
            {chosenOption.result.outcome}
          </p>
        </div>

        <div className="rounded-xl border border-bronze/25 bg-card p-4">
          <h3 className="mb-1.5 text-xs font-semibold tracking-widest text-bronze">对方反应</h3>
          <p className="text-[13.5px] leading-[1.78] text-ink">
            {chosenOption.result.opponent_reaction}
          </p>
        </div>

        <div className="rounded-xl border border-pine/25 bg-card p-4">
          <h3 className="mb-1.5 text-xs font-semibold tracking-widest text-pine">底层拆解</h3>
          <p className="text-[13.5px] leading-[1.78] text-ink">{chosenOption.result.analysis}</p>
        </div>

        <div className="rounded-xl border border-vermilion/25 border-l-4 border-l-vermilion bg-card p-4">
          <h3 className="mb-1.5 text-xs font-semibold tracking-widest text-vermilion">隐性代价</h3>
          <p className="text-[13.5px] leading-[1.78] text-ink">
            {chosenOption.result.hidden_cost}
          </p>
        </div>
      </section>

      {/* 史书原型卡片：仅到达终局节点后展示，防止连续博弈提前剧透 */}
      {isScenarioEnd && (
        <section className="mb-4 rounded-xl border border-bronze/40 bg-[#FBF6EB] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="seal-badge rounded-xs px-1.5 py-0.5 text-[10px] tracking-widest">
                原典
              </span>
              <h3 className="font-serif text-sm font-bold text-ink">史书原型</h3>
            </div>
            <span className="text-[11px] text-bronze">{scenario.historical_reveal.source}</span>
          </div>

          <p className="mb-1 text-xs font-medium text-ink">
            {scenario.historical_reveal.era_and_figure}
          </p>
          <p className="mb-3 font-serif text-sm font-semibold text-vermilion">
            {scenario.historical_reveal.event_name}
          </p>

          <blockquote className="mb-3 rounded-lg border-l-2 border-bronze bg-card/85 px-3 py-2.5 font-serif text-[13px] leading-[1.85] text-ink">
            “{scenario.historical_reveal.original_quote}”
          </blockquote>

          <p className="text-[13px] leading-[1.78] text-ink-muted">
            {scenario.historical_reveal.historical_truth}
          </p>
        </section>
      )}

      {/* 折叠偷看其余选项 */}
      <section className="mb-2 overflow-hidden rounded-xl border border-bronze/25 bg-card">
        <button
          type="button"
          onClick={() => setShowOthers((prev) => !prev)}
          aria-expanded={showOthers}
          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-ink transition hover:bg-paper/60"
        >
          <span>偷看本节点其余 {otherOptions.length} 个选项</span>
          <span className="text-xs text-bronze">{showOthers ? '收起 ▲' : '展开 ▼'}</span>
        </button>

        {showOthers && (
          <div className="space-y-3 border-t border-bronze/20 p-3.5">
            {otherOptions.map(({ opt, letter }) => {
              const om = GRADE_META[opt.result.grade];
              return (
                <div
                  key={opt.id}
                  className="rounded-lg border border-bronze/18 bg-paper/75 p-3"
                >
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-ink/8 px-1.5 py-0.5 text-[11px] font-bold text-ink">
                      {letter}
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                      style={{ color: om.color, backgroundColor: om.bg }}
                    >
                      {om.label}
                    </span>
                    {opt.is_historical && (
                      <span className="rounded bg-vermilion/10 px-1.5 py-0.5 text-[10px] font-medium text-vermilion">
                        史实
                      </span>
                    )}
                  </div>
                  <p className="mb-1.5 text-[13px] font-medium leading-snug text-ink">
                    {opt.text}
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-ink-muted">
                    <span className="font-medium text-bronze">简评：</span>
                    {opt.result.brief_comment}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 底部推进按钮 */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[460px] border-t border-bronze/20 bg-paper/95 px-4 py-3 backdrop-blur-xs">
        {isScenarioEnd ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-lg border border-bronze/35 bg-card px-4 py-3 text-sm text-ink transition hover:border-bronze"
            >
              返回大厅
            </button>
            <button
              type="button"
              onClick={onRandomNext}
              className="flex-1 rounded-lg bg-ink px-4 py-3 text-sm font-medium tracking-wider text-card transition hover:bg-ink/90 active:scale-[0.99]"
            >
              随机下一局 →
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="w-full rounded-lg bg-ink px-4 py-3 text-sm font-medium tracking-wider text-card transition hover:bg-ink/90 active:scale-[0.99]"
          >
            {nextButtonLabel}
          </button>
        )}
      </div>
    </div>
  );
}
