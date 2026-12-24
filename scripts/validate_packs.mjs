#!/usr/bin/env node
/**
 * 破局 POJU — 题库 JSON 静态校验脚本
 * 校验内容：
 * 1. 必填字段非空与 pack.id / scenario.id 唯一性
 * 2. entry_node_id 与 next_node_id 无死链；BFS 防孤岛；DFS 防环路；至少一条终局路径
 * 3. micro_probe / single_decision: 1 节点，选项数 5–7
 *    multi_round: 3–5 节点，每节点选项数 2–4，state_delta 键必须在 initial_state 中声明
 * 4. 每个剧本至少有 1 个 is_historical: true
 * 5. 每节点严格 2 条征兆；每个选项 text 为 15–35 字纯动作/原话文案
 * 6. 去剧透与零提示扫描（禁止出现真实人名、朝代、地名及诱导暗示词）
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACKS_DIR = path.resolve(__dirname, '../src/data/packs');

const VALID_DIFFICULTIES = new Set(['intro', 'advanced']);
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
  '东汉', '西汉', '汉末', '秦末', '三国', '建安', '五代',
  '官渡', '乌巢', '故市', '鸿门', '咸阳', '霸上',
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

function scanSpoiler(location, text) {
  if (typeof text !== 'string') return;
  for (const word of BANNED_SPOILER_WORDS) {
    if (text.includes(word)) {
      addError(location, `触发去剧透/零提示规则，包含违禁词 "${word}"`);
    }
  }
}

function validatePack(fileName, pack, seenPackIds) {
  if (!pack || typeof pack !== 'object' || Array.isArray(pack)) {
    addError(fileName, '顶层必须为 JSON 对象');
    return null;
  }

  for (const key of ['id', 'title', 'subtitle', 'version', 'description']) {
    if (!isNonEmptyString(pack[key])) {
      addError(fileName, `缺少或为空的必填字段 "${key}"`);
    }
  }

  if (isNonEmptyString(pack.id)) {
    if (seenPackIds.has(pack.id)) {
      addError(fileName, `重复的 pack.id "${pack.id}"`);
    } else {
      seenPackIds.add(pack.id);
    }
  }

  if (!VALID_DIFFICULTIES.has(pack.difficulty)) {
    addError(fileName, `difficulty "${pack.difficulty}" 非法，仅支持 intro | advanced`);
  }

  if (!Array.isArray(pack.tags) || pack.tags.length === 0 || !pack.tags.every(isNonEmptyString)) {
    addError(fileName, 'tags 必须为至少包含 1 个非空字符串的数组');
  }

  if (!Array.isArray(pack.scenarios) || pack.scenarios.length === 0) {
    addError(fileName, 'scenarios 必须为至少包含 1 局的数组');
    return null;
  }

  const seenScenarioIds = new Set();
  let totalNodes = 0;
  let totalOptions = 0;
  const typeList = [];

  for (const sc of pack.scenarios) {
    const scLabel = isNonEmptyString(sc?.id) ? sc.id : '(unnamed_scenario)';
    const scLoc = `${fileName} > ${scLabel}`;

    for (const key of ['id', 'code', 'title', 'entry_node_id']) {
      if (!isNonEmptyString(sc?.[key])) {
        addError(scLoc, `缺少或为空的必填字段 "${key}"`);
      }
    }

    if (isNonEmptyString(sc?.id)) {
      if (seenScenarioIds.has(sc.id)) {
        addError(scLoc, `卷内 scenario.id 重复: "${sc.id}"`);
      } else {
        seenScenarioIds.add(sc.id);
      }
    }

    if (!VALID_SCENARIO_TYPES.has(sc?.type)) {
      addError(scLoc, `type "${sc?.type}" 非法，仅支持 micro_probe | single_decision | multi_round`);
    } else {
      typeList.push(`${sc.type}(${sc.id})`);
    }

    if (!VALID_FAMILIARITIES.has(sc?.familiarity)) {
      addError(scLoc, `familiarity "${sc?.familiarity}" 非法，仅支持 semi_known | obscure`);
    }

    scanSpoiler(`${scLoc} > title`, sc?.title);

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
    }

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

    // 校验 nodes 数量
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
        scanSpoiler(`${nodeLoc} > situation`, node.situation);
      }

      if (!Array.isArray(node?.omens) || node.omens.length !== 2) {
        addError(nodeLoc, `omens 必须严格为 2 条征兆，当前为 ${Array.isArray(node?.omens) ? node.omens.length : 0}`);
      } else {
        node.omens.forEach((omen, idx) => {
          const oLoc = `${nodeLoc} > omens[${idx}]`;
          if (!isNonEmptyString(omen?.title) || !isNonEmptyString(omen?.detail)) {
            addError(oLoc, '征兆必须包含非空 title 与 detail');
          } else {
            scanSpoiler(`${oLoc}.title`, omen.title);
            scanSpoiler(`${oLoc}.detail`, omen.detail);
          }
        });
      }

      // 校验 options 数量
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
          scanSpoiler(`${optLoc}.text`, opt.text);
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

    // 校验入口、死链、可达性、无环与终局可达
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

    // BFS 防孤岛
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

    // DFS 三色法防环路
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
    id: pack.id,
    difficulty: pack.difficulty,
    scenarios: pack.scenarios.length,
    nodes: totalNodes,
    options: totalOptions,
    types: typeList.join(', '),
  };
}

function main() {
  if (!fs.existsSync(PACKS_DIR)) {
    console.error(`[ERROR] 题库目录不存在: ${PACKS_DIR}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(PACKS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  if (files.length === 0) {
    console.error('[ERROR] 未找到任何题库 JSON 文件');
    process.exit(1);
  }

  const seenPackIds = new Set();
  const summaries = [];

  for (const file of files) {
    const fullPath = path.join(PACKS_DIR, file);
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch (err) {
      addError(file, `JSON 解析失败: ${err.message}`);
      continue;
    }
    const summary = validatePack(file, parsed, seenPackIds);
    if (summary) summaries.push(summary);
  }

  if (errors.length > 0) {
    console.error(`\n❌ 题库静态校验失败，共 ${errors.length} 项错误：\n`);
    for (const err of errors) {
      console.error('  ' + err);
    }
    console.error('');
    process.exit(1);
  }

  console.log('\n✅ 题库静态校验全部通过（无死链 / 无孤岛 / 无环路 / 选项数与字数合规 / 零剧透）：\n');
  for (const s of summaries) {
    console.log(
      `  • ${s.file} [${s.id}] | 难度: ${s.difficulty} | 样题: ${s.scenarios} | 节点: ${s.nodes} | 选项: ${s.options} | 题型: ${s.types}`,
    );
  }
  console.log('');
}

main();
