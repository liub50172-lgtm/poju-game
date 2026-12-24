/**
 * 破局 POJU — 核心 TypeScript 类型定义
 * 支持多批次自动加载（src/data/batches/*.json），兼容百题以上无限扩展
 */

export type ScenarioType = 'micro_probe' | 'single_decision' | 'multi_round';

export type Familiarity = 'semi_known' | 'obscure';

export type OutcomeGrade = 'breakthrough' | 'steady' | 'costly' | 'dead_end';

export interface StateMetricDef {
  label: string;
  value: number;
  min: number;
  max: number;
  /** true 表示数值越高越危险（如「猜忌」） */
  inverse?: boolean;
}

export interface Omen {
  title: string;
  detail: string;
}

export interface TraitDelta {
  /** 务实 */
  pragmatism: number;
  /** 隐忍 */
  restraint: number;
  /** 止损果断 */
  decisiveness: number;
}

export interface OptionResult {
  grade: OutcomeGrade;
  summary_tag: string;
  outcome: string;
  opponent_reaction: string;
  analysis: string;
  hidden_cost: string;
  brief_comment: string;
}

export interface OptionItem {
  id: string;
  /** 纯动作或原话文案（15–35 字），PlayView 唯一展示文字 */
  text: string;
  next_node_id: string | null;
  is_historical: boolean;
  state_delta?: Record<string, number>;
  trait_delta: TraitDelta;
  result: OptionResult;
}

export interface ScenarioNode {
  id: string;
  round: number;
  stage_label?: string;
  situation: string;
  omens: [Omen, Omen];
  options: OptionItem[];
}

export interface HistoricalReveal {
  source: string;
  era_and_figure: string;
  event_name: string;
  original_quote: string;
  historical_truth: string;
}

export interface Scenario {
  id: string;
  code: string;
  title: string;
  type: ScenarioType;
  familiarity: Familiarity;
  entry_node_id: string;
  initial_state?: Record<string, StateMetricDef>;
  nodes: ScenarioNode[];
  historical_reveal: HistoricalReveal;
}

export interface BatchFile {
  batch_id: string;
  title: string;
  version: string;
  scenarios: Scenario[];
}

/* ==================== 运行时状态、筛选与战报类型 ==================== */

export type ViewMode = 'home' | 'play' | 'reveal' | 'report';

export type ScenarioFilter =
  | 'all'
  | 'unplayed'
  | 'micro_probe'
  | 'single_decision'
  | 'multi_round';

export interface DisplayOption {
  option: OptionItem;
  /** 动态分配的展示序号（A–G） */
  label: string;
}

export interface DecisionRecord {
  scenarioId: string;
  nodeId: string;
  optionId: string;
  grade: OutcomeGrade;
  isHistorical: boolean;
  traitDelta: TraitDelta;
  timestamp: number;
}

export interface RevealSnapshot {
  scenarioId: string;
  nodeId: string;
  optionId: string;
  /** 本节点洗牌后的选项 ID 顺序，确保 RevealView 与 PlayView 标签完全一致 */
  optionOrder?: string[];
  stateDelta?: Record<string, number>;
  isScenarioEnd: boolean;
}

export interface ScenarioRecord {
  scenarioId: string;
  finalGrade: OutcomeGrade;
  hitHistorical: boolean;
  decisions: DecisionRecord[];
  completedAt: number;
}

export interface ActiveRunState {
  scenarioId: string;
  lastView: 'play' | 'reveal';
  currentNodeId: string;
  currentOptionOrder?: string[];
  currentState: Record<string, number>;
  lastStateDelta: Record<string, number>;
  decisions: DecisionRecord[];
  pendingReveal: RevealSnapshot | null;
  updatedAt: number;
}

export interface LibraryProgress {
  /** 已完成的局记录，key 为 scenarioId */
  records: Record<string, ScenarioRecord>;
  /** 当前正在进行中的单局快照（可跨刷新恢复） */
  activeRun: ActiveRunState | null;
  updatedAt: number;
}

export interface TraitScores {
  pragmatism: number;
  restraint: number;
  decisiveness: number;
}

export interface TraitInsight {
  key: keyof TraitScores;
  label: string;
  score: number;
  tagline: string;
  analysis: string;
}

export interface ScenarioSummaryItem {
  scenarioId: string;
  code: string;
  title: string;
  type: ScenarioType;
  finalGrade: OutcomeGrade;
  hitHistorical: boolean;
  eventName: string;
  eraAndFigure: string;
  source: string;
  completedAt: number;
}

export interface LibraryReport {
  packId: string;
  packTitle: string;
  packSubtitle: string;
  totalScenariosInLibrary: number;
  completedScenariosCount: number;
  breakthroughCount: number;
  steadyCount: number;
  costlyCount: number;
  deadEndCount: number;
  historicalHitCount: number;
  totalDecisionCount: number;
  scores: TraitScores;
  insights: TraitInsight[];
  archetypeTitle: string;
  archetypeSeal: string;
  archetypeSummary: string;
  comment: string;
  scenarioSummaries: ScenarioSummaryItem[];
  shareText: string;
  generatedAt: string;
}
