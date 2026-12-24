import { useMemo, useState } from 'react';
import HomeView from './components/HomeView';
import PlayView from './components/PlayView';
import RevealView from './components/RevealView';
import ReportView from './components/ReportView';
import { ALL_SCENARIOS, BATCH_LIST, getScenarioById } from './dataLoader';
import type {
  ActiveRunState,
  DisplayOption,
  LibraryProgress,
  OptionItem,
  Scenario,
  ScenarioNode,
  ViewMode,
} from './types/game';
import { computeLibraryReport } from './utils/report';
import {
  clearLibraryProgress,
  loadLibraryProgress,
  saveLibraryProgress,
} from './utils/storage';

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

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

function createFreshRun(scenario: Scenario): ActiveRunState {
  const entryNode = scenario.nodes.find((n) => n.id === scenario.entry_node_id);
  return {
    scenarioId: scenario.id,
    lastView: 'play',
    currentNodeId: scenario.entry_node_id,
    currentOptionOrder: entryNode ? shuffleOptionIds(entryNode.options) : undefined,
    currentState: buildInitialState(scenario),
    lastStateDelta: {},
    decisions: [],
    pendingReveal: null,
    updatedAt: Date.now(),
  };
}

export default function App() {
  const [library, setLibrary] = useState<LibraryProgress>(() => loadLibraryProgress());
  const [view, setView] = useState<ViewMode>('home');

  const commitLibrary = (next: LibraryProgress) => {
    saveLibraryProgress(next);
    setLibrary(next);
  };

  const handleStartScenario = (scenarioId: string) => {
    const scenario = getScenarioById(scenarioId);
    if (!scenario) return;
    const run = createFreshRun(scenario);
    commitLibrary({
      ...library,
      activeRun: run,
      updatedAt: Date.now(),
    });
    setView('play');
  };

  const handleContinueActive = () => {
    const run = library.activeRun;
    if (!run) return;
    const scenario = getScenarioById(run.scenarioId);
    if (!scenario) return;

    if (run.lastView === 'reveal' && run.pendingReveal) {
      setView('reveal');
      return;
    }

    const currNode = scenario.nodes.find((n) => n.id === run.currentNodeId);
    if (currNode && !isValidOptionOrder(currNode, run.currentOptionOrder)) {
      commitLibrary({
        ...library,
        activeRun: {
          ...run,
          currentOptionOrder: shuffleOptionIds(currNode.options),
          updatedAt: Date.now(),
        },
        updatedAt: Date.now(),
      });
    }
    setView('play');
  };

  const pickRandomScenarioId = (excludeId?: string): string | null => {
    if (ALL_SCENARIOS.length === 0) return null;
    const unplayed = ALL_SCENARIOS.filter(
      (s) => !library.records[s.id] && s.id !== excludeId,
    );
    const pool =
      unplayed.length > 0
        ? unplayed
        : ALL_SCENARIOS.filter((s) => s.id !== excludeId);
    const finalPool = pool.length > 0 ? pool : ALL_SCENARIOS;
    const idx = Math.floor(Math.random() * finalPool.length);
    return finalPool[idx].id;
  };

  const handleRandomStart = () => {
    const targetId = pickRandomScenarioId(library.activeRun?.scenarioId);
    if (targetId) handleStartScenario(targetId);
  };

  const handleSelectOption = (optionId: string) => {
    const run = library.activeRun;
    if (!run) return;
    const scenario = getScenarioById(run.scenarioId);
    if (!scenario) return;
    const node = scenario.nodes.find((n) => n.id === run.currentNodeId);
    if (!node) return;
    const option = node.options.find((o) => o.id === optionId);
    if (!option) return;

    const updatedState = applyStateDelta(scenario, run.currentState, option.state_delta);
    const isScenarioEnd = option.next_node_id === null;
    const effectiveOrder = isValidOptionOrder(node, run.currentOptionOrder)
      ? run.currentOptionOrder
      : node.options.map((o) => o.id);

    const newDecision = {
      scenarioId: scenario.id,
      nodeId: node.id,
      optionId: option.id,
      grade: option.result.grade,
      isHistorical: option.is_historical,
      traitDelta: option.trait_delta,
      timestamp: Date.now(),
    };
    const nextDecisions = [...run.decisions, newDecision];

    const nextRecords = { ...library.records };
    if (isScenarioEnd) {
      nextRecords[scenario.id] = {
        scenarioId: scenario.id,
        finalGrade: option.result.grade,
        hitHistorical: nextDecisions.every((d) => d.isHistorical),
        decisions: nextDecisions,
        completedAt: Date.now(),
      };
    }

    commitLibrary({
      records: nextRecords,
      activeRun: {
        ...run,
        lastView: 'reveal',
        currentState: updatedState,
        lastStateDelta: option.state_delta ?? {},
        decisions: nextDecisions,
        pendingReveal: {
          scenarioId: scenario.id,
          nodeId: node.id,
          optionId: option.id,
          optionOrder: effectiveOrder,
          stateDelta: option.state_delta,
          isScenarioEnd,
        },
        updatedAt: Date.now(),
      },
      updatedAt: Date.now(),
    });
    setView('reveal');
  };

  const handleNextAfterReveal = () => {
    const run = library.activeRun;
    if (!run || !run.pendingReveal) {
      setView('home');
      return;
    }
    const { scenarioId, nodeId, optionId, isScenarioEnd } = run.pendingReveal;
    const scenario = getScenarioById(scenarioId);
    const node = scenario?.nodes.find((n) => n.id === nodeId);
    const option = node?.options.find((o) => o.id === optionId);

    if (!isScenarioEnd && option?.next_node_id) {
      const nextNode = scenario?.nodes.find((n) => n.id === option.next_node_id);
      commitLibrary({
        ...library,
        activeRun: {
          ...run,
          lastView: 'play',
          currentNodeId: option.next_node_id,
          currentOptionOrder: nextNode ? shuffleOptionIds(nextNode.options) : undefined,
          pendingReveal: null,
          updatedAt: Date.now(),
        },
        updatedAt: Date.now(),
      });
      setView('play');
      return;
    }

    // 单局完成：清理 activeRun，返回大厅
    commitLibrary({
      ...library,
      activeRun: null,
      updatedAt: Date.now(),
    });
    setView('home');
  };

  const handleRandomNextAfterReveal = () => {
    const currentId = library.activeRun?.scenarioId;
    const nextId = pickRandomScenarioId(currentId);
    if (!nextId) {
      handleNextAfterReveal();
      return;
    }
    handleStartScenario(nextId);
  };

  const handleBackHome = () => {
    if (library.activeRun?.pendingReveal?.isScenarioEnd) {
      commitLibrary({
        ...library,
        activeRun: null,
        updatedAt: Date.now(),
      });
    }
    setView('home');
  };

  const handleViewReport = () => {
    if (Object.keys(library.records).length === 0) return;
    setView('report');
  };

  const handleClearProgress = () => {
    clearLibraryProgress();
    setLibrary({
      records: {},
      activeRun: null,
      updatedAt: Date.now(),
    });
    setView('home');
  };

  const report = useMemo(
    () => computeLibraryReport(ALL_SCENARIOS, library.records),
    [library.records],
  );

  const renderContent = () => {
    if (view === 'play' && library.activeRun) {
      const scenario = getScenarioById(library.activeRun.scenarioId);
      const node = scenario?.nodes.find((n) => n.id === library.activeRun?.currentNodeId);
      if (scenario && node) {
        return (
          <PlayView
            scenario={scenario}
            node={node}
            displayOptions={buildDisplayOptions(node, library.activeRun.currentOptionOrder)}
            currentState={library.activeRun.currentState}
            lastStateDelta={library.activeRun.lastStateDelta}
            onSelectOption={handleSelectOption}
            onBackHome={handleBackHome}
          />
        );
      }
    }

    if (view === 'reveal' && library.activeRun?.pendingReveal) {
      const { scenarioId, nodeId, optionId, optionOrder, stateDelta, isScenarioEnd } =
        library.activeRun.pendingReveal;
      const scenario = getScenarioById(scenarioId);
      const node = scenario?.nodes.find((n) => n.id === nodeId);
      const option = node?.options.find((o) => o.id === optionId);
      if (scenario && node && option) {
        return (
          <RevealView
            scenario={scenario}
            node={node}
            displayOptions={buildDisplayOptions(node, optionOrder)}
            chosenOption={option}
            stateDelta={stateDelta}
            isScenarioEnd={isScenarioEnd}
            onNext={handleNextAfterReveal}
            onRandomNext={handleRandomNextAfterReveal}
            onBackHome={handleBackHome}
          />
        );
      }
    }

    if (view === 'report') {
      return (
        <ReportView
          report={report}
          onRestart={handleClearProgress}
          onBackHome={handleBackHome}
        />
      );
    }

    return (
      <HomeView
        scenarios={ALL_SCENARIOS}
        records={library.records}
        activeRun={library.activeRun}
        batchCount={BATCH_LIST.length}
        onStartScenario={handleStartScenario}
        onContinueActive={handleContinueActive}
        onRandomStart={handleRandomStart}
        onViewReport={handleViewReport}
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
