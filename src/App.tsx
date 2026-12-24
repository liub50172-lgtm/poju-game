import { useMemo, useState } from 'react';
import HomeView from './components/HomeView';
import PlayView from './components/PlayView';
import RevealView from './components/RevealView';
import ReportView from './components/ReportView';
import { getPackById, PACKS } from './data/packs';
import type {
  DisplayOption,
  OptionItem,
  Pack,
  PackProgress,
  Scenario,
  ScenarioNode,
  ViewMode,
} from './types/game';
import { computePackReport } from './utils/report';
import {
  clearPackProgress,
  loadAllProgress,
  savePackProgress,
} from './utils/storage';

function buildInitialState(scenario: Scenario): Record<string, number> {
  const out: Record<string, number> = {};
  if (scenario.initial_state) {
    for (const [key, def] of Object.entries(scenario.initial_state)) {
      out[key] = def.value;
    }
  }
  return out;
}

function applyStateDelta(
  scenario: Scenario,
  current: Record<string, number>,
  delta?: Record<string, number>,
): Record<string, number> {
  const next = { ...current };
  if (!delta || !scenario.initial_state) return next;
  for (const [key, change] of Object.entries(delta)) {
    const def = scenario.initial_state[key];
    if (!def) continue;
    const base = next[key] ?? def.value;
    next[key] = Math.max(def.min, Math.min(def.max, base + change));
  }
  return next;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

/**
 * Fisher-Yates 随机洗牌：返回打乱后的选项 ID 序列
 */
function shuffleOptionIds(options: OptionItem[]): string[] {
  const ids = options.map((o) => o.id);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

function isValidOptionOrder(node: ScenarioNode, order?: string[]): order is string[] {
  if (!Array.isArray(order) || order.length !== node.options.length) return false;
  const optionIdSet = new Set(node.options.map((o) => o.id));
  const seen = new Set<string>();
  for (const id of order) {
    if (!optionIdSet.has(id) || seen.has(id)) return false;
    seen.add(id);
  }
  return true;
}

function buildDisplayOptions(node: ScenarioNode, order?: string[]): DisplayOption[] {
  const optionMap = new Map(node.options.map((o) => [o.id, o]));
  const orderedIds = isValidOptionOrder(node, order)
    ? order
    : node.options.map((o) => o.id);
  return orderedIds.map((id, idx) => ({
    option: optionMap.get(id)!,
    label: OPTION_LABELS[idx] ?? String(idx + 1),
  }));
}

function createFreshProgress(pack: Pack): PackProgress {
  const first = pack.scenarios[0];
  const entryNode = first.nodes.find((n) => n.id === first.entry_node_id);
  return {
    packId: pack.id,
    lastView: 'play',
    currentScenarioIndex: 0,
    currentNodeId: first.entry_node_id,
    currentOptionOrder: entryNode ? shuffleOptionIds(entryNode.options) : undefined,
    currentState: buildInitialState(first),
    lastStateDelta: {},
    decisions: [],
    completedScenarioIds: [],
    pendingReveal: null,
    completed: false,
    updatedAt: Date.now(),
  };
}

export default function App() {
  const [progressMap, setProgressMap] = useState<Record<string, PackProgress>>(() =>
    loadAllProgress(),
  );
  const [activePackId, setActivePackId] = useState<string | null>(null);
  const [view, setView] = useState<ViewMode>('home');

  const activePack = activePackId ? getPackById(activePackId) ?? null : null;
  const activeProgress = activePackId ? progressMap[activePackId] ?? null : null;

  const commitProgress = (next: PackProgress) => {
    savePackProgress(next);
    setProgressMap((prev) => ({ ...prev, [next.packId]: next }));
  };

  const handleStartPack = (packId: string) => {
    const pack = getPackById(packId);
    if (!pack) return;
    const fresh = createFreshProgress(pack);
    commitProgress(fresh);
    setActivePackId(packId);
    setView('play');
  };

  const handleContinuePack = (packId: string) => {
    const pack = getPackById(packId);
    const prog = progressMap[packId];
    if (!pack || !prog) {
      handleStartPack(packId);
      return;
    }
    setActivePackId(packId);
    if (prog.completed) {
      setView('report');
    } else if (prog.lastView === 'reveal' && prog.pendingReveal) {
      setView('reveal');
    } else {
      const currScenario = pack.scenarios[prog.currentScenarioIndex];
      const currNode = currScenario?.nodes.find((n) => n.id === prog.currentNodeId);
      if (currNode && !isValidOptionOrder(currNode, prog.currentOptionOrder)) {
        commitProgress({
          ...prog,
          currentOptionOrder: shuffleOptionIds(currNode.options),
          updatedAt: Date.now(),
        });
      }
      setView('play');
    }
  };

  const handleViewReport = (packId: string) => {
    if (!progressMap[packId]?.completed) return;
    setActivePackId(packId);
    setView('report');
  };

  const handleRestartPack = (packId: string) => {
    clearPackProgress(packId);
    setProgressMap((prev) => {
      const next = { ...prev };
      delete next[packId];
      return next;
    });
    handleStartPack(packId);
  };

  const handleBackHome = () => {
    setView('home');
  };

  const handleSelectOption = (optionId: string) => {
    if (!activePack || !activeProgress) return;
    const scenario = activePack.scenarios[activeProgress.currentScenarioIndex];
    if (!scenario) return;
    const node = scenario.nodes.find((n) => n.id === activeProgress.currentNodeId);
    if (!node) return;
    const option = node.options.find((o) => o.id === optionId);
    if (!option) return;

    const updatedState = applyStateDelta(
      scenario,
      activeProgress.currentState,
      option.state_delta,
    );
    const isScenarioEnd = option.next_node_id === null;

    const nextCompletedIds =
      isScenarioEnd && !activeProgress.completedScenarioIds.includes(scenario.id)
        ? [...activeProgress.completedScenarioIds, scenario.id]
        : activeProgress.completedScenarioIds;

    const effectiveOrder = isValidOptionOrder(node, activeProgress.currentOptionOrder)
      ? activeProgress.currentOptionOrder
      : node.options.map((o) => o.id);

    const nextProgress: PackProgress = {
      ...activeProgress,
      lastView: 'reveal',
      currentState: updatedState,
      lastStateDelta: option.state_delta ?? {},
      decisions: [
        ...activeProgress.decisions,
        {
          scenarioId: scenario.id,
          nodeId: node.id,
          optionId: option.id,
          grade: option.result.grade,
          isHistorical: option.is_historical,
          traitDelta: option.trait_delta,
          timestamp: Date.now(),
        },
      ],
      completedScenarioIds: nextCompletedIds,
      pendingReveal: {
        scenarioId: scenario.id,
        nodeId: node.id,
        optionId: option.id,
        optionOrder: effectiveOrder,
        stateDelta: option.state_delta,
        isScenarioEnd,
      },
      updatedAt: Date.now(),
    };

    commitProgress(nextProgress);
    setView('reveal');
  };

  const handleNextAfterReveal = () => {
    if (!activePack || !activeProgress || !activeProgress.pendingReveal) return;
    const { scenarioId, nodeId, optionId, isScenarioEnd } = activeProgress.pendingReveal;
    const scenario = activePack.scenarios.find((s) => s.id === scenarioId);
    const node = scenario?.nodes.find((n) => n.id === nodeId);
    const option = node?.options.find((o) => o.id === optionId);

    if (!isScenarioEnd && option?.next_node_id) {
      const nextNode = scenario?.nodes.find((n) => n.id === option.next_node_id);
      commitProgress({
        ...activeProgress,
        lastView: 'play',
        currentNodeId: option.next_node_id,
        currentOptionOrder: nextNode ? shuffleOptionIds(nextNode.options) : undefined,
        pendingReveal: null,
        updatedAt: Date.now(),
      });
      setView('play');
      return;
    }

    const nextIdx = activeProgress.currentScenarioIndex + 1;
    if (nextIdx < activePack.scenarios.length) {
      const nextScenario = activePack.scenarios[nextIdx];
      const nextEntryNode = nextScenario.nodes.find(
        (n) => n.id === nextScenario.entry_node_id,
      );
      commitProgress({
        ...activeProgress,
        lastView: 'play',
        currentScenarioIndex: nextIdx,
        currentNodeId: nextScenario.entry_node_id,
        currentOptionOrder: nextEntryNode
          ? shuffleOptionIds(nextEntryNode.options)
          : undefined,
        currentState: buildInitialState(nextScenario),
        lastStateDelta: {},
        pendingReveal: null,
        updatedAt: Date.now(),
      });
      setView('play');
      return;
    }

    commitProgress({
      ...activeProgress,
      lastView: 'report',
      pendingReveal: null,
      completed: true,
      updatedAt: Date.now(),
    });
    setView('report');
  };

  const activeReport = useMemo(() => {
    if (!activePack || !activeProgress) return null;
    return computePackReport(activePack, activeProgress.decisions);
  }, [activePack, activeProgress]);

  const renderContent = () => {
    if (view === 'play' && activePack && activeProgress) {
      const scenario = activePack.scenarios[activeProgress.currentScenarioIndex];
      const node = scenario?.nodes.find((n) => n.id === activeProgress.currentNodeId);
      if (scenario && node) {
        return (
          <PlayView
            scenarioIndex={activeProgress.currentScenarioIndex}
            totalScenarios={activePack.scenarios.length}
            scenario={scenario}
            node={node}
            displayOptions={buildDisplayOptions(node, activeProgress.currentOptionOrder)}
            currentState={activeProgress.currentState}
            lastStateDelta={activeProgress.lastStateDelta}
            onSelectOption={handleSelectOption}
            onBackHome={handleBackHome}
          />
        );
      }
    }

    if (view === 'reveal' && activePack && activeProgress?.pendingReveal) {
      const { scenarioId, nodeId, optionId, optionOrder, stateDelta, isScenarioEnd } =
        activeProgress.pendingReveal;
      const scenarioIndex = activePack.scenarios.findIndex((s) => s.id === scenarioId);
      const scenario = activePack.scenarios[scenarioIndex];
      const node = scenario?.nodes.find((n) => n.id === nodeId);
      const option = node?.options.find((o) => o.id === optionId);
      if (scenario && node && option) {
        return (
          <RevealView
            scenarioIndex={scenarioIndex}
            totalScenarios={activePack.scenarios.length}
            scenario={scenario}
            node={node}
            displayOptions={buildDisplayOptions(node, optionOrder)}
            chosenOption={option}
            stateDelta={stateDelta}
            isScenarioEnd={isScenarioEnd}
            isLastScenario={scenarioIndex === activePack.scenarios.length - 1}
            onNext={handleNextAfterReveal}
            onBackHome={handleBackHome}
          />
        );
      }
    }

    if (view === 'report' && activePack && activeReport) {
      return (
        <ReportView
          report={activeReport}
          onRestart={() => handleRestartPack(activePack.id)}
          onBackHome={handleBackHome}
        />
      );
    }

    return (
      <HomeView
        packs={PACKS}
        progressMap={progressMap}
        onStartPack={handleStartPack}
        onContinuePack={handleContinuePack}
        onViewReport={handleViewReport}
        onRestartPack={handleRestartPack}
      />
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#ECE6DA]">
      <div className="paper-frame mx-auto min-h-screen w-full max-w-[460px] border-x border-bronze/15 shadow-[0_0_40px_rgba(28,25,23,0.06)]">
        {renderContent()}
      </div>
    </div>
  );
}
