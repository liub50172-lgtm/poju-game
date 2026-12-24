#!/usr/bin/env node
/**
 * 破局 POJU — 多批次题库静态校验脚本（支持 src/data/batches/*.json）
 * 校验内容：
 * 1. 批次必填字段非空与 batch_id 全局唯一
 * 2. 全局防重：跨所有批次检查重复的 scenario.id 与 scenario.code
 * 3. entry_node_id 与 next_node_id 无死链；BFS 防孤岛；DFS 防环路；至少一条终局路径
 * 4. micro_probe / single_decision: 1 节点，选项数 5–7
 *    multi_round: 3–5 节点，每节点选项数 2–4，state_delta 键必须在 initial_state 中声明
 * 5. 每个剧本至少有 1 个 is_historical: true
 * 6. 每节点严格 2 条征兆；每个选项 text 为 15–35 字纯动作/原话文案
 * 7. 去剧透与零提示扫描（静态禁词表 + 每题自身 historical_reveal 人物关键词动态提取）
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BATCHES_DIR = path.resolve(__dirname, '../src/data/batches');

const VALID_SCENARIO_TYPES = new Set(['micro_probe', 'single_decision', 'multi_round']);
const VALID_FAMILIARITIES = new Set(['semi_known', 'obscure']);
const VALID_GRADES = new Set(['breakthrough', 'steady', 'costly', 'dead_end']);
const TRAIT_KEYS = ['pragmatism', 'restraint', 'decisiveness'];

const BANNED_SPOILER_WORDS = [
  '曹操', '许攸', '袁绍', '子卿', '审配',
  '萧何', '黥布', '陈豨', '关中', '相国', '自污',
  '冯道', '耶律德光', '契丹', '后晋', '后汉', '汴京', '开封', '赵延寿',
  '曹彬', '赵匡胤', '宋太祖', '李煜', '北宋', '南唐', '金陵', '南京', '江南',
  '刘邦', '项羽', '项伯', '张良', '樊哙', '范增', '项庄', '曹无伤', '陈平',
  '宇文邕', '宇文护', '宇文直', '宇文神举', '宇文孝伯', '王轨', '何泉',
  '北周', '南陈', '长安', '同州', '含仁殿', '酒诰', '玉珽',
  '雍齿', '虞诩', '甘茂', '秦武王', '宜阳', '息壤', '武都', '周亚夫', '细柳',
  '汉文帝', '狄仁杰', '武则天', '郭子仪', '药葛罗', '泾阳', '回纥', '吐蕃',
  '触龙', '赵太后', '长安君', '丙吉', '寇准', '宋真宗', '澶渊',
  '费边', '汉尼拔', '屋大维', '奥古斯都', '凯撒', '古罗马',
  '司马懿', '曹爽', '李胜', '高平陵', '洛水', '于谦', '瓦剌', '也先', '土木堡', '北京',
  '烛之武', '秦穆公', '郑庄公', '共叔段', '弦高', '鲍叔牙', '管仲', '齐桓公',
  '晋文公', '重耳', '城濮', '退避三舍', '晏婴', '晏子', '崔杼', '齐庄公',
  '商鞅', '徙木立信', '蔺相如', '廉颇', '渑池', '范雎', '秦昭王', '远交近攻',
  '田单', '乐毅', '即墨', '燕惠王', '庞葱', '三人成虎', '孟尝君', '冯驩', '焚券市义',
  '勾践', '夫差', '会稽', '吴王', '越王', '吕不韦', '子楚', '异人', '华阳夫人',
  '奇货可居', '安国君', '邯郸', '春秋',
  '东汉', '西汉', '汉末', '秦末', '三国', '建安', '五代', '曹魏', '明正统', '战国',
  '官渡', '乌巢', '故市', '鸿门', '咸阳', '霸上', '荥阳',
  '最佳选项', '正确答案', '标准答案', '史实选择', '明显错误', '最蠢做法',
];

const errors = [];

function addError(location, message) {
  errors.push(`[ERROR] ${location}: ${message}`);
}

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function isFiniteNumber(val) {
  return typeof val === 'number' && Number.isFinite(val);
}

function countChars(str) {
  return Array.from(str.trim()).length;
}

function buildDynamicSpoilerTerms(hr) {
  const set = new Set(BANNED_SPOILER_WORDS);
  if (hr && isNonEmptyString(hr.era_and_figure)) {
    // 提取 "·" 之后的人物部分
    const afterDot = hr.era_and_figure.split('·')[1] ?? '';
    const tokens = afterDot
      .split(/[与及、，,（）()\s/]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2 && t !== '元老院');
    for (const t of tokens) {
      // 忽略通用称谓词
      if (['皇帝', '太后', '太子', '单于', '诸侯'].includes(t)) continue;
      set.add(t);
    }
  }
  return Array.from(set);
}

function scanSpoiler(location, text, terms) {
  if (typeof text !== 'string') return;
  for (const word of terms) {
    if (text.includes(word)) {
      addError(location, `触发去剧透/零提示规则，包含违禁词 "${word}"`);
    }
  }
}

function normalizeEraKey(raw) {
  return raw
    .toLowerCase()
    .replace(/[\s·，,。、：:；;（）()]/g, '');
}

function validateBatch(fileName, batch, seenBatchIds, seenScenarioIds, seenScenarioCodes, seenEraFigures) {
  if (!batch || typeof batch !== 'object' || Array.isArray(batch)) {
    addError(fileName, '顶层必须为 JSON 对象');
    return null;
  }

  for (const key of ['batch_id', 'title', 'version']) {
    if (!isNonEmptyString(batch[key])) {
      addError(fileName, `缺少或为空的必填字段 "${key}"`);
    }
  }

  if (isNonEmptyString(batch.batch_id)) {
    if (seenBatchIds.has(batch.batch_id)) {
      addError(fileName, `重复的 batch_id "${batch.batch_id}"`);
    } else {
      seenBatchIds.add(batch.batch_id);
    }
  }

  if (!Array.isArray(batch.scenarios) || batch.scenarios.length === 0) {
    addError(fileName, 'scenarios 必须为至少包含 1 题的数组');
    return null;
  }

  let totalNodes = 0;
  let totalOptions = 0;
  const typeCounts = { micro_probe: 0, single_decision: 0, multi_round: 0 };

  for (const sc of batch.scenarios) {
    const scLabel = isNonEmptyString(sc?.id) ? sc.id : '(unnamed_scenario)';
    const scLoc = `${fileName} > ${scLabel}`;

    for (const key of ['id', 'code', 'title', 'entry_node_id']) {
      if (!isNonEmptyString(sc?.[key])) {
        addError(scLoc, `缺少或为空的必填字段 "${key}"`);
      }
    }

    // 全局防重：scenario.id
    if (isNonEmptyString(sc?.id)) {
      if (seenScenarioIds.has(sc.id)) {
        addError(scLoc, `全局重复的 scenario.id "${sc.id}"（已存在于 ${seenScenarioIds.get(sc.id)}）`);
      } else {
        seenScenarioIds.set(sc.id, fileName);
      }
    }

    // 全局防重：scenario.code
    if (isNonEmptyString(sc?.code)) {
      if (seenScenarioCodes.has(sc.code)) {
        addError(scLoc, `全局重复的 scenario.code "${sc.code}"（已存在于 ${seenScenarioCodes.get(sc.code)}）`);
      } else {
        seenScenarioCodes.set(sc.code, fileName);
      }
    }

    if (!VALID_SCENARIO_TYPES.has(sc?.type)) {
      addError(scLoc, `type "${sc?.type}" 非法，仅支持 micro_probe | single_decision | multi_round`);
    } else {
      typeCounts[sc.type] += 1;
    }

    if (!VALID_FAMILIARITIES.has(sc?.familiarity)) {
      addError(scLoc, `familiarity "${sc?.familiarity}" 非法，仅支持 semi_known | obscure`);
    }

    // 校验 historical_reveal
    const hr = sc?.historical_reveal;
    if (!hr || typeof hr !== 'object') {
      addError(scLoc, '缺少 historical_reveal 对象');
    } else {
      for (const hk of ['source', 'era_and_figure', 'event_name', 'original_quote', 'historical_truth']) {
        if (!isNonEmptyString(hr[hk])) {
          addError(`${scLoc} > historical_reveal`, `缺少或为空的必填字段 "${hk}"`);
        }
      }
      const eraRaw = isNonEmptyString(hr.era_and_figures)
        ? hr.era_and_figures
        : isNonEmptyString(hr.era_and_figure)
          ? hr.era_and_figure
          : '';
      if (eraRaw) {
        const eraKey = normalizeEraKey(eraRaw);
        if (seenEraFigures.has(eraKey)) {
          addError(
            `${scLoc} > historical_reveal.era_and_figure`,
            `全局重复的人物/年代原型 "${eraRaw}"（已存在于 ${seenEraFigures.get(eraKey)}）`,
          );
        } else {
          seenEraFigures.set(eraKey, `${fileName} > ${scLabel}`);
        }
      }
    }

    const spoilerTerms = buildDynamicSpoilerTerms(hr);
    scanSpoiler(`${scLoc} > title`, sc?.title, spoilerTerms);

    // 校验 initial_state
    const declaredStateKeys = new Set();
    if (sc?.initial_state !== undefined) {
      if (!sc.initial_state || typeof sc.initial_state !== 'object' || Array.isArray(sc.initial_state)) {
        addError(scLoc, 'initial_state 必须为键值对象');
      } else {
        for (const [key, def] of Object.entries(sc.initial_state)) {
          const stLoc = `${scLoc} > initial_state.${key}`;
          declaredStateKeys.add(key);
          if (!def || typeof def !== 'object') {
            addError(stLoc, '状态定义必须为对象');
            continue;
          }
          if (!isNonEmptyString(def.label)) {
            addError(stLoc, '缺少或为空的 label');
          }
          if (!isFiniteNumber(def.min) || !isFiniteNumber(def.max) || !isFiniteNumber(def.value)) {
            addError(stLoc, 'min / max / value 必须为有限数字');
          } else if (!(def.min < def.max) || def.value < def.min || def.value > def.max) {
            addError(stLoc, '需满足 min <= value <= max 且 min < max');
          }
          if (def.inverse !== undefined && typeof def.inverse !== 'boolean') {
            addError(stLoc, 'inverse 若存在必须为布尔值');
          }
        }
      }
    }

    if (!Array.isArray(sc?.nodes) || sc.nodes.length === 0) {
      addError(scLoc, 'nodes 必须为非空数组');
      continue;
    }

    const isSingle = sc.type === 'micro_probe' || sc.type === 'single_decision';
    if (isSingle && sc.nodes.length !== 1) {
      addError(scLoc, `${sc.type} 题型必须恰有 1 个节点，当前为 ${sc.nodes.length}`);
    }
    if (sc.type === 'multi_round' && (sc.nodes.length < 3 || sc.nodes.length > 5)) {
      addError(scLoc, `multi_round 题型节点数必须在 3–5 之间，当前为 ${sc.nodes.length}`);
    }

    const nodeMap = new Map();
    let historicalOptionCount = 0;

    for (const node of sc.nodes) {
      const nodeId = isNonEmptyString(node?.id) ? node.id : '(unnamed_node)';
      const nodeLoc = `${scLoc} > ${nodeId}`;
      totalNodes += 1;

      if (!isNonEmptyString(node?.id)) {
        addError(nodeLoc, '节点缺少 id');
      } else if (nodeMap.has(node.id)) {
        addError(nodeLoc, `节点 id 重复: "${node.id}"`);
      } else {
        nodeMap.set(node.id, node);
      }

      if (!Number.isInteger(node?.round) || node.round < 1) {
        addError(nodeLoc, 'round 必须为 >= 1 的整数');
      }

      if (!isNonEmptyString(node?.situation)) {
        addError(nodeLoc, '缺少或为空的 situation');
      } else {
        scanSpoiler(`${nodeLoc} > situation`, node.situation, spoilerTerms);
      }

      if (!Array.isArray(node?.omens) || node.omens.length !== 2) {
        addError(nodeLoc, `omens 必须严格为 2 条征兆，当前为 ${Array.isArray(node?.omens) ? node.omens.length : 0}`);
      } else {
        node.omens.forEach((omen, idx) => {
          const oLoc = `${nodeLoc} > omens[${idx}]`;
          if (!isNonEmptyString(omen?.title) || !isNonEmptyString(omen?.detail)) {
            addError(oLoc, '征兆必须包含非空 title 与 detail');
          } else {
            scanSpoiler(`${oLoc}.title`, omen.title, spoilerTerms);
            scanSpoiler(`${oLoc}.detail`, omen.detail, spoilerTerms);
          }
        });
      }

      if (!Array.isArray(node?.options)) {
        addError(nodeLoc, 'options 必须为数组');
        continue;
      }
      if (isSingle && (node.options.length < 5 || node.options.length > 7)) {
        addError(nodeLoc, `${sc.type} 题型选项数必须在 5–7 之间，当前为 ${node.options.length}`);
      }
      if (sc.type === 'multi_round' && (node.options.length < 2 || node.options.length > 4)) {
        addError(nodeLoc, `multi_round 每节点选项数必须在 2–4 之间，当前为 ${node.options.length}`);
      }

      const seenOptionIds = new Set();
      for (const opt of node.options) {
        const optId = isNonEmptyString(opt?.id) ? opt.id : '(unnamed_option)';
        const optLoc = `${nodeLoc} > ${optId}`;
        totalOptions += 1;

        if (!isNonEmptyString(opt?.id)) {
          addError(optLoc, '选项缺少 id');
        } else if (seenOptionIds.has(opt.id)) {
          addError(optLoc, `节点内选项 id 重复: "${opt.id}"`);
        } else {
          seenOptionIds.add(opt.id);
        }

        if (!isNonEmptyString(opt?.text)) {
          addError(optLoc, '选项缺少或为空的 text');
        } else {
          const len = countChars(opt.text);
          if (len < 15 || len > 35) {
            addError(optLoc, `选项 text 字数须在 15–35 字之间，当前为 ${len} 字："${opt.text}"`);
          }
          scanSpoiler(`${optLoc}.text`, opt.text, spoilerTerms);
        }

        if (typeof opt?.is_historical !== 'boolean') {
          addError(optLoc, 'is_historical 必须为布尔值');
        } else if (opt.is_historical) {
          historicalOptionCount += 1;
        }

        if (opt?.next_node_id !== null && !isNonEmptyString(opt?.next_node_id)) {
          addError(optLoc, 'next_node_id 必须为 null 或非空字符串');
        }
        if (isSingle && opt?.next_node_id !== null) {
          addError(optLoc, `${sc.type} 题型选项的 next_node_id 必须为 null`);
        }

        if (opt?.state_delta !== undefined) {
          if (!opt.state_delta || typeof opt.state_delta !== 'object' || Array.isArray(opt.state_delta)) {
            addError(optLoc, 'state_delta 必须为对象');
          } else {
            for (const [k, v] of Object.entries(opt.state_delta)) {
              if (!declaredStateKeys.has(k)) {
                addError(optLoc, `state_delta 引用了未在 initial_state 中声明的键 "${k}"`);
              }
              if (!isFiniteNumber(v)) {
                addError(optLoc, `state_delta["${k}"] 必须为有限数字`);
              }
            }
          }
        }

        if (!opt?.trait_delta || typeof opt.trait_delta !== 'object') {
          addError(optLoc, '缺少 trait_delta 对象');
        } else {
          for (const tk of TRAIT_KEYS) {
            const tv = opt.trait_delta[tk];
            if (!isFiniteNumber(tv) || tv < -30 || tv > 30) {
              addError(`${optLoc} > trait_delta`, `${tk} 必须为 [-30, 30] 的数字，当前为 ${tv}`);
            }
          }
        }

        const res = opt?.result;
        if (!res || typeof res !== 'object') {
          addError(optLoc, '缺少 result 对象');
        } else {
          if (!VALID_GRADES.has(res.grade)) {
            addError(`${optLoc} > result`, `grade "${res.grade}" 非法`);
          }
          for (const rk of ['summary_tag', 'outcome', 'opponent_reaction', 'analysis', 'hidden_cost', 'brief_comment']) {
            if (!isNonEmptyString(res[rk])) {
              addError(`${optLoc} > result`, `缺少或为空的必填字段 "${rk}"`);
            }
          }
        }
      }
    }

    if (historicalOptionCount < 1) {
      addError(scLoc, '每个剧本至少要有 1 个 is_historical: true 的选项');
    }

    if (!nodeMap.has(sc.entry_node_id)) {
      addError(scLoc, `死链：entry_node_id "${sc.entry_node_id}" 未在 nodes 中定义`);
      continue;
    }

    let hasTerminal = false;
    for (const [nodeId, node] of nodeMap.entries()) {
      for (const opt of node.options || []) {
        if (opt.next_node_id === null) {
          hasTerminal = true;
        } else if (typeof opt.next_node_id === 'string' && !nodeMap.has(opt.next_node_id)) {
          addError(`${scLoc} > ${nodeId} > ${opt.id}`, `死链：next_node_id "${opt.next_node_id}" 不存在`);
        }
      }
    }

    if (!hasTerminal) {
      addError(scLoc, '不存在任何 next_node_id === null 的终局选项');
    }

    const visited = new Set([sc.entry_node_id]);
    const queue = [sc.entry_node_id];
    while (queue.length > 0) {
      const currId = queue.shift();
      const currNode = nodeMap.get(currId);
      for (const opt of currNode?.options || []) {
        if (typeof opt.next_node_id === 'string' && nodeMap.has(opt.next_node_id) && !visited.has(opt.next_node_id)) {
          visited.add(opt.next_node_id);
          queue.push(opt.next_node_id);
        }
      }
    }
    for (const nodeId of nodeMap.keys()) {
      if (!visited.has(nodeId)) {
        addError(`${scLoc} > ${nodeId}`, '孤岛节点：无法从 entry_node_id 抵达');
      }
    }

    const color = new Map();
    function dfs(u) {
      color.set(u, 1);
      const node = nodeMap.get(u);
      for (const opt of node?.options || []) {
        const v = opt?.next_node_id;
        if (typeof v !== 'string' || !nodeMap.has(v)) continue;
        const c = color.get(v) || 0;
        if (c === 1) {
          addError(`${scLoc} > ${u} > ${opt.id}`, `检测到环路：${u} -> ${v}`);
          return;
        }
        if (c === 0) dfs(v);
      }
      color.set(u, 2);
    }
    dfs(sc.entry_node_id);
  }

  return {
    file: fileName,
    batchId: batch.batch_id,
    scenarios: batch.scenarios.length,
    nodes: totalNodes,
    options: totalOptions,
    typeCounts,
  };
}

function main() {
  if (!fs.existsSync(BATCHES_DIR)) {
    console.error(`[ERROR] 批次题库目录不存在: ${BATCHES_DIR}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(BATCHES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  if (files.length === 0) {
    console.error('[ERROR] 未找到任何批次 JSON 文件');
    process.exit(1);
  }

  const seenBatchIds = new Set();
  const seenScenarioIds = new Map();
  const seenScenarioCodes = new Map();
  const seenEraFigures = new Map();
  const summaries = [];

  for (const file of files) {
    const fullPath = path.join(BATCHES_DIR, file);
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch (err) {
      addError(file, `JSON 解析失败: ${err.message}`);
      continue;
    }
    const summary = validateBatch(
      file,
      parsed,
      seenBatchIds,
      seenScenarioIds,
      seenScenarioCodes,
      seenEraFigures,
    );
    if (summary) summaries.push(summary);
  }

  if (errors.length > 0) {
    console.error(`\n❌ 多批次题库校验失败，共 ${errors.length} 项错误：\n`);
    for (const err of errors) {
      console.error('  ' + err);
    }
    console.error('');
    process.exit(1);
  }

  const totalScenarios = summaries.reduce((acc, s) => acc + s.scenarios, 0);
  const totalNodes = summaries.reduce((acc, s) => acc + s.nodes, 0);
  const totalOptions = summaries.reduce((acc, s) => acc + s.options, 0);

  console.log(`\n✅ 多批次题库校验全部通过 | Total scenarios: ${totalScenarios} / 200`);
  console.log(`   批次: ${summaries.length} | 节点: ${totalNodes} | 选项: ${totalOptions} | 全局无重 ID / 无撞题原型 / 无死链 / 零剧透\n`);
  for (const s of summaries) {
    console.log(
      `  • ${s.file} [${s.batchId}] | 题数: ${s.scenarios}（试探 ${s.typeCounts.micro_probe} / 单次 ${s.typeCounts.single_decision} / 连续 ${s.typeCounts.multi_round}） | 节点: ${s.nodes} | 选项: ${s.options}`,
    );
  }
  console.log('');
}

main();
