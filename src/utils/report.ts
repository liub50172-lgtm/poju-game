import type {
  LibraryReport,
  OutcomeGrade,
  Scenario,
  ScenarioRecord,
  ScenarioSummaryItem,
  ScenarioType,
  TraitInsight,
  TraitScores,
} from '../types/game';

export const GRADE_META: Record<
  OutcomeGrade,
  { label: string; shortLabel: string; color: string; bg: string; border: string }
> = {
  breakthrough: {
    label: '险中破局',
    shortLabel: '破局',
    color: '#2A5B4C',
    bg: 'rgba(42, 91, 76, 0.10)',
    border: 'rgba(42, 91, 76, 0.40)',
  },
  steady: {
    label: '稳健守成',
    shortLabel: '守成',
    color: '#6E5535',
    bg: 'rgba(140, 109, 70, 0.11)',
    border: 'rgba(140, 109, 70, 0.42)',
  },
  costly: {
    label: '虽生犹亏',
    shortLabel: '惜亏',
    color: '#8C5B23',
    bg: 'rgba(140, 91, 35, 0.11)',
    border: 'rgba(140, 91, 35, 0.42)',
  },
  dead_end: {
    label: '落入死局',
    shortLabel: '死局',
    color: '#A62C2B',
    bg: 'rgba(166, 44, 43, 0.09)',
    border: 'rgba(166, 44, 43, 0.38)',
  },
};

export const SCENARIO_TYPE_META: Record<ScenarioType, string> = {
  micro_probe: '微观试探',
  single_decision: '单次博弈',
  multi_round: '连续博弈',
};

export const TRAIT_META: Record<keyof TraitScores, { label: string; color: string }> = {
  pragmatism: { label: '务实', color: '#2A5B4C' },
  restraint: { label: '隐忍', color: '#8C6D46' },
  decisiveness: { label: '止损果断', color: '#A62C2B' },
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalizeTrait(rawDelta: number, count: number): number {
  if (count <= 0) return 50;
  const avg = rawDelta / count;
  return Math.round(clamp(50 + avg * 1.9, 10, 96));
}

function describeTrait(key: keyof TraitScores, score: number): { tagline: string; analysis: string } {
  if (key === 'pragmatism') {
    if (score >= 74) {
      return {
        tagline: '看重实际筹码，不被虚名牵绊',
        analysis: '你在关键时刻习惯先核对双方的真实处境与利益交换，愿意用眼前的面子换取可落地的生存空间。',
      };
    }
    if (score >= 52) {
      return {
        tagline: '兼顾情理与得失，分寸较稳',
        analysis: '既懂得照顾关系与规则，也清楚底线在哪里，通常不会为了证明自己正确而把局面逼死。',
      };
    }
    return {
      tagline: '偏重立场与态度，轻视交换条件',
      analysis: '作决定时更看重“理该如此”而非“对方怕什么”，在信息不对称的局里容易过早暴露弱点。',
    };
  }

  if (key === 'restraint') {
    if (score >= 74) {
      return {
        tagline: '压得住火气，留得下缓冲余地',
        analysis: '面对试探与冒犯能克制即时反应，优先观察对手的动机与顾虑，再决定露出多少底牌。',
      };
    }
    if (score >= 52) {
      return {
        tagline: '收放有度，不轻易硬碰',
        analysis: '多数情况下能够保持冷静，但在压力骤升的关头，仍偶尔会流露出一丝急于辩明清白的心态。',
      };
    }
    return {
      tagline: '反应偏直，易受现场情绪牵引',
      analysis: '倾向于当场把话说死或亮出姿态。在敌意已重的博弈场里，这往往会提前帮对方坐实动手借口。',
    };
  }

  if (score >= 74) {
    return {
      tagline: '见势即收，敢于舍弃沉没成本',
      analysis: '一旦判断旧计划或社交礼数已成为负累，能够果断跳过繁文缛节，先保住核心命脉再谈善后。',
    };
  }
  if (score >= 52) {
    return {
      tagline: '谨慎求稳，窗口期内略作权衡',
      analysis: '你愿意在退让前确认局势走向，多数情况下能及时抽身，只是偶尔会多付出一层缓冲成本。',
    };
  }
  return {
    tagline: '习惯再等一等，易错失低成本窗口',
    analysis: '面对突发危局时仍倾向用礼节、拖延或外援维持原状，往往把本可早退的代价留到了最后。',
  };
}

function resolveArchetype(
  scores: TraitScores,
  breakthroughCount: number,
  completedCount: number,
): { title: string; seal: string; summary: string; comment: string } {
  const { pragmatism: p, restraint: r, decisiveness: d } = scores;
  const highP = p >= 66;
  const highR = r >= 66;
  const highD = d >= 66;
  const rate = completedCount > 0 ? breakthroughCount / completedCount : 0;

  if (completedCount >= 3 && rate >= 0.7 && highP && highD) {
    return {
      title: '审势破局者',
      seal: '破局',
      summary: '拆解结构 · 善用交换与止损',
      comment:
        '你在多局推演里没有被人物口碑或场面话带偏，能先辨认对方的顾虑、面子与底线，再决定什么时候给台阶、什么时候果断抽身。需要注意的是，许多历史上的高胜率解法同样押上了极高的信任或他人风险。',
    };
  }
  if (highP && highR && highD) {
    return {
      title: '沉稳持局者',
      seal: '持局',
      summary: '克制情绪 · 进退皆有算度',
      comment:
        '你习惯在动手前先留一条缓冲缝隙，既不轻易亮出全部弱点，也懂得在势头转坏时迅速收手。这类风格未必显得凌厉，却往往能把局势的失控概率压到最低。',
    };
  }
  if (highP && highD) {
    return {
      title: '果断止损派',
      seal: '止损',
      summary: '务实干脆 · 拒绝无效纠缠',
      comment:
        '你看重当下的真实筹码，也敢在关键节点割舍虚礼与沉没成本。若能在高风险对峙里再多留一分耐心和给对手的台阶，善后成本还会更低一些。',
    };
  }
  if (highP && highR) {
    return {
      title: '静观权衡客',
      seal: '权衡',
      summary: '先察后动 · 留有回旋余地',
      comment:
        '你懂得用礼数和克制稳住局面，避免过早把关系撕破。需要留心的是，在窗口转瞬即逝的试探局里，过长的观望有时本身也会消耗掉原本的筹码。',
    };
  }
  if (highR) {
    return {
      title: '守礼缓进者',
      seal: '守礼',
      summary: '顾全体面 · 偏向稳妥周旋',
      comment:
        '你的判断偏重秩序、礼节与缓和冲突，这在平稳协作中非常可靠。但面对实力悬殊且猜忌已生的局面时，适时跳出常规程序、提前切割风险会更安全。',
    };
  }
  return {
    title: '直觉试局人',
    seal: '问策',
    summary: '凭常理应对 · 值得再复盘分支',
    comment:
      '你的选择更贴近日常直觉与直来直去的道理，因此在暗含猜忌与权力落差的场景里，几次碰上了意料之外的反弹。不妨打开各局未选分支对比一下：同一句实话，换个节奏说，对方的反应往往截然不同。',
  };
}

export function computeLibraryReport(
  allScenarios: Scenario[],
  records: Record<string, ScenarioRecord>,
): LibraryReport {
  const scenarioMap = new Map(allScenarios.map((s) => [s.id, s]));
  const completedList = Object.values(records)
    .filter((rec) => scenarioMap.has(rec.scenarioId))
    .sort((a, b) => b.completedAt - a.completedAt);

  let rawP = 0;
  let rawR = 0;
  let rawD = 0;
  let historicalHitCount = 0;
  let totalDecisionCount = 0;
  let breakthroughCount = 0;
  let steadyCount = 0;
  let costlyCount = 0;
  let deadEndCount = 0;

  const scenarioSummaries: ScenarioSummaryItem[] = [];

  for (const rec of completedList) {
    const sc = scenarioMap.get(rec.scenarioId)!;
    if (rec.finalGrade === 'breakthrough') breakthroughCount += 1;
    else if (rec.finalGrade === 'steady') steadyCount += 1;
    else if (rec.finalGrade === 'costly') costlyCount += 1;
    else deadEndCount += 1;

    for (const dec of rec.decisions) {
      rawP += dec.traitDelta.pragmatism;
      rawR += dec.traitDelta.restraint;
      rawD += dec.traitDelta.decisiveness;
      if (dec.isHistorical) historicalHitCount += 1;
      totalDecisionCount += 1;
    }

    scenarioSummaries.push({
      scenarioId: sc.id,
      code: sc.code,
      title: sc.title,
      type: sc.type,
      finalGrade: rec.finalGrade,
      hitHistorical: rec.hitHistorical,
      eventName: sc.historical_reveal.event_name,
      eraAndFigure: sc.historical_reveal.era_and_figure,
      source: sc.historical_reveal.source,
      completedAt: rec.completedAt,
    });
  }

  const scores: TraitScores = {
    pragmatism: normalizeTrait(rawP, totalDecisionCount),
    restraint: normalizeTrait(rawR, totalDecisionCount),
    decisiveness: normalizeTrait(rawD, totalDecisionCount),
  };

  const insights: TraitInsight[] = (['pragmatism', 'restraint', 'decisiveness'] as const).map(
    (key) => {
      const desc = describeTrait(key, scores[key]);
      return {
        key,
        label: TRAIT_META[key].label,
        score: scores[key],
        tagline: desc.tagline,
        analysis: desc.analysis,
      };
    },
  );

  const archetype = resolveArchetype(scores, breakthroughCount, completedList.length);
  const now = new Date();
  const generatedAt = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

  const recentLines = scenarioSummaries
    .slice(0, 6)
    .map((s) => `${s.code}《${s.title}》：${GRADE_META[s.finalGrade].label}（原型：${s.eraAndFigure}）`);

  const shareText = [
    `【破局 POJU】题库推演战报（已结 ${completedList.length}/${allScenarios.length} 局）`,
    `推演称号：「${archetype.title}」｜破局 ${breakthroughCount}｜契合史实 ${historicalHitCount}/${totalDecisionCount} 步`,
    `务实 ${scores.pragmatism} ｜ 隐忍 ${scores.restraint} ｜ 止损果断 ${scores.decisiveness}`,
    '',
    archetype.comment,
    '',
    ...recentLines,
  ].join('\n');

  return {
    packId: 'library',
    packTitle: `题库已结 ${completedList.length} / ${allScenarios.length} 局`,
    packSubtitle: '破局 POJU · 多批次历史博弈引擎',
    totalScenariosInLibrary: allScenarios.length,
    completedScenariosCount: completedList.length,
    breakthroughCount,
    steadyCount,
    costlyCount,
    deadEndCount,
    historicalHitCount,
    totalDecisionCount,
    scores,
    insights,
    archetypeTitle: archetype.title,
    archetypeSeal: archetype.seal,
    archetypeSummary: archetype.summary,
    comment: archetype.comment,
    scenarioSummaries,
    shareText,
    generatedAt,
  };
}
