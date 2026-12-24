import { useState } from 'react';
import type { LibraryReport } from '../types/game';
import { GRADE_META, SCENARIO_TYPE_META, TRAIT_META } from '../utils/report';
import { downloadPosterPng, renderPosterDataUrl } from '../utils/poster';

interface ReportViewProps {
  report: LibraryReport;
  onRestart: () => void;
  onBackHome: () => void;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function ReportView({ report, onRestart, onBackHome }: ReportViewProps) {
  const [toast, setToast] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleDownload = () => {
    try {
      downloadPosterPng(report);
      showToast('已生成并触发下载 750×1180 战报 PNG');
    } catch {
      showToast('海报生成失败，请重试');
    }
  };

  const handlePreview = () => {
    try {
      const url = renderPosterDataUrl(report);
      setPreviewUrl(url);
    } catch {
      showToast('海报预览失败，请重试');
    }
  };

  const handleCopy = async () => {
    const ok = await copyTextSafe(report.shareText);
    showToast(ok ? '已复制战报文案' : '复制失败，请手动长按选择');
  };

  return (
    <div className="fade-in flex min-h-screen flex-col px-4 py-5 pb-10">
      {/* 顶栏 */}
      <header className="mb-4 flex items-center justify-between border-b border-bronze/20 pb-3">
        <button
          type="button"
          onClick={onBackHome}
          className="rounded border border-bronze/30 bg-card px-2.5 py-1 text-xs text-ink-muted transition hover:text-ink"
        >
          ← 返回大厅
        </button>
        <span className="text-xs tracking-widest text-bronze">题库总战报</span>
      </header>

      {/* 称号主卡 */}
      <section className="mb-4 rounded-xl border border-bronze/35 bg-card p-5 text-center shadow-xs">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md seal-badge text-base font-bold tracking-widest">
          {report.archetypeSeal}
        </div>
        <p className="text-xs tracking-widest text-bronze">{report.packTitle}</p>
        <h2 className="mt-1 font-serif text-3xl font-bold tracking-wide text-ink">
          {report.archetypeTitle}
        </h2>
        <p className="mt-2 inline-block rounded-full border border-vermilion/30 bg-vermilion/6 px-3 py-0.5 text-xs text-vermilion">
          {report.archetypeSummary}
        </p>

        {/* 四项统计 */}
        <div className="mt-5 grid grid-cols-4 gap-2 border-t border-bronze/15 pt-4">
          <div>
            <div className="font-serif text-xl font-bold text-pine">{report.breakthroughCount}</div>
            <div className="text-[11px] text-ink-muted">破局</div>
          </div>
          <div>
            <div className="font-serif text-xl font-bold text-bronze">{report.steadyCount}</div>
            <div className="text-[11px] text-ink-muted">守成</div>
          </div>
          <div>
            <div className="font-serif text-xl font-bold text-[#8C5B23]">{report.costlyCount}</div>
            <div className="text-[11px] text-ink-muted">惜亏</div>
          </div>
          <div>
            <div className="font-serif text-xl font-bold text-vermilion">
              {report.historicalHitCount}/{report.totalDecisionCount}
            </div>
            <div className="text-[11px] text-ink-muted">契合史实</div>
          </div>
        </div>
      </section>

      {/* 三维倾向进度条 */}
      <section className="mb-4 rounded-xl border border-bronze/25 bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-serif text-sm font-bold text-ink">三维倾向</h3>
          <span className="text-[11px] text-ink-muted">务实 · 隐忍 · 止损果断</span>
        </div>

        <div className="space-y-4">
          {report.insights.map((ins) => {
            const meta = TRAIT_META[ins.key];
            return (
              <div key={ins.key}>
                <div className="mb-1 flex items-baseline justify-between">
                  <div>
                    <span className="text-sm font-semibold text-ink">{ins.label}</span>
                    <span className="ml-2 text-xs text-ink-muted">{ins.tagline}</span>
                  </div>
                  <span
                    className="font-serif text-lg font-bold tabular-nums"
                    style={{ color: meta.color }}
                  >
                    {ins.score}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-ink/8">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${ins.score}%`, backgroundColor: meta.color }}
                  />
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">{ins.analysis}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 复盘短评 */}
      <section className="mb-4 rounded-xl border border-bronze/25 border-l-4 border-l-bronze bg-card p-4">
        <h3 className="mb-1.5 text-xs font-semibold tracking-widest text-bronze">整卷评语</h3>
        <p className="font-serif text-[14px] leading-[1.85] text-ink">{report.comment}</p>
      </section>

      {/* 逐局原型回顾 */}
      <section className="mb-5 space-y-2">
        <h3 className="px-0.5 text-xs font-semibold tracking-widest text-ink-muted">
          已完成复盘（{report.completedScenariosCount} 局）
        </h3>
        {report.scenarioSummaries.slice(0, 12).map((sc) => {
          const gm = GRADE_META[sc.finalGrade];
          return (
            <div
              key={sc.scenarioId}
              className="rounded-lg border border-bronze/20 bg-card px-3.5 py-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-serif text-sm font-semibold text-ink">
                  <span className="mr-1.5 font-sans text-xs text-bronze">{sc.code}</span>
                  《{sc.title}》
                </div>
                <span
                  className="rounded px-2 py-0.5 text-[11px] font-medium"
                  style={{ color: gm.color, backgroundColor: gm.bg }}
                >
                  {gm.label}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[12px] text-ink-muted">
                <span>
                  {SCENARIO_TYPE_META[sc.type]} · {sc.eraAndFigure}
                </span>
                <span className="text-[11px] text-bronze">{sc.source}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* 导出与分享操作 */}
      <section className="space-y-2.5">
        <button
          type="button"
          onClick={handleDownload}
          className="w-full rounded-lg bg-vermilion px-4 py-3 text-sm font-medium text-card transition hover:opacity-92 active:scale-[0.99]"
        >
          保存竖版战报 PNG（750×1180）
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handlePreview}
            className="rounded-lg border border-bronze/35 bg-card px-3 py-2.5 text-sm text-ink transition hover:border-bronze"
          >
            预览战报图
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-pine/35 bg-card px-3 py-2.5 text-sm text-pine transition hover:bg-pine/6"
          >
            复制战报文案
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onRestart}
            className="rounded-lg border border-bronze/25 bg-paper px-3 py-2.5 text-xs text-ink-muted transition hover:text-ink"
          >
            清空记录重来
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="rounded-lg border border-bronze/25 bg-paper px-3 py-2.5 text-xs text-ink-muted transition hover:text-ink"
          >
            返回大厅
          </button>
        </div>
      </section>

      {/* Toast 提示 */}
      {toast && (
        <div className="fixed inset-x-0 bottom-6 z-40 mx-auto w-fit max-w-[90vw] rounded-full bg-ink px-4 py-2 text-xs text-card shadow-lg">
          {toast}
        </div>
      )}

      {/* 海报预览弹窗 */}
      {previewUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="战报海报预览"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4 backdrop-blur-xs"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-[380px] flex-col overflow-hidden rounded-xl bg-paper p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex shrink-0 items-center justify-between px-1">
              <span className="text-xs font-medium text-ink">战报预览（750×1180）</span>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="rounded px-2 py-0.5 text-xs text-ink-muted hover:bg-ink/8"
              >
                关闭
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-bronze/25">
              <img src={previewUrl} alt="破局竖版战报海报" className="block h-auto w-full" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
