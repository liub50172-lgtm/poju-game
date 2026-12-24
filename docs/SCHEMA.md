# 破局 POJU — 统一多类型剧本 JSON 数据协议（SCHEMA）

本协议与 `src/types/game.ts` 及 `scripts/validate_packs.mjs` 严格对齐，统一采用 `snake_case` 字段命名。

---

## 1. 顶层对象：`Pack`

| 字段 | 类型 | 必填 | 约束说明 |
| --- | --- | --- | --- |
| `id` | `string` | 是 | 全局唯一卷 ID（如 `"pack_01_intro"`） |
| `title` | `string` | 是 | 专题卷标题 |
| `subtitle` | `string` | 是 | 副标题 |
| `difficulty` | `"intro" \| "advanced"` | 是 | 难度档位 |
| `version` | `string` | 是 | 版本号（如 `"1.0.0"`） |
| `tags` | `string[]` | 是 | 展示标签，至少 1 项 |
| `description` | `string` | 是 | 选卷大厅简介 |
| `scenarios` | `Scenario[]` | 是 | 剧本数组，至少 1 局 |

---

## 2. 单局剧本：`Scenario`

| 字段 | 类型 | 必填 | 约束说明 |
| --- | --- | --- | --- |
| `id` | `string` | 是 | 卷内唯一剧本 ID |
| `code` | `string` | 是 | 编号（如 `"01"`） |
| `title` | `string` | 是 | 去剧透标题（不含真名、朝代、地名） |
| `type` | `"micro_probe" \| "single_decision" \| "multi_round"` | 是 | 题型 |
| `familiarity` | `"semi_known" \| "obscure"` | 是 | 熟悉度标记 |
| `entry_node_id` | `string` | 是 | 起始节点 ID，须存在于 `nodes` |
| `initial_state` | `Record<string, StateMetricDef>` | 否 | `multi_round` 可选状态条定义 |
| `nodes` | `ScenarioNode[]` | 是 | `micro_probe` / `single_decision` 必须恰有 `1` 节点；`multi_round` 必须 `3–5` 节点 |
| `historical_reveal` | `HistoricalReveal` | 是 | 终局节点揭晓的正史原型 |

---

## 3. 状态条定义：`StateMetricDef`

| 字段 | 类型 | 必填 | 约束说明 |
| --- | --- | --- | --- |
| `label` | `string` | 是 | 中文名称（如 `"猜忌"`、`"筹码"`） |
| `value` | `number` | 是 | 初始数值，须满足 `min <= value <= max` |
| `min` | `number` | 是 | 下界 |
| `max` | `number` | 是 | 上界，须满足 `min < max` |
| `inverse` | `boolean` | 否 | `true` 表示数值越高越危险（如「猜忌」） |

---

## 4. 节点：`ScenarioNode`

| 字段 | 类型 | 必填 | 约束说明 |
| --- | --- | --- | --- |
| `id` | `string` | 是 | 局内唯一节点 ID |
| `round` | `number` | 是 | 正整数幕次（`1, 2, 3...`） |
| `stage_label` | `string` | 否 | 幕次标签（如 `"第一幕 · 夜半急报"`） |
| `situation` | `string` | 是 | 脱敏处境叙述 |
| `omens` | `[Omen, Omen]` | 是 | 严格 2 条征兆 `{ title: string, detail: string }` |
| `options` | `OptionItem[]` | 是 | `micro_probe` / `single_decision` 为 `5–7` 项；`multi_round` 每节点为 `2–4` 项 |

---

## 5. 选项：`OptionItem`

| 字段 | 类型 | 必填 | 约束说明 |
| --- | --- | --- | --- |
| `id` | `string` | 是 | 节点内唯一选项 ID |
| `text` | `string` | 是 | **纯动作或原话文案（15–35 字）**，`PlayView` 唯一展示文字 |
| `next_node_id` | `string \| null` | 是 | 跳转目标节点 ID；终局为 `null` |
| `is_historical` | `boolean` | 是 | 是否符合正史选择（每个剧本至少有 1 个 `true`） |
| `state_delta` | `Record<string, number>` | 否 | 仅可引用 `initial_state` 中已定义的键 |
| `trait_delta` | `TraitDelta` | 是 | `{ pragmatism, restraint, decisiveness }`，每项在 `[-30, 30]` |
| `result` | `OptionResult` | 是 | 落子后揭晓的复盘内容 |

---

## 6. 复盘结果：`OptionResult`

| 字段 | 类型 | 必填 | 约束说明 |
| --- | --- | --- | --- |
| `grade` | `"breakthrough" \| "steady" \| "costly" \| "dead_end"` | 是 | 险中破局 / 稳健守成 / 虽生犹亏 / 落入死局 |
| `summary_tag` | `string` | 是 | 简短结果标题 |
| `outcome` | `string` | 是 | 即时下场 |
| `opponent_reaction` | `string` | 是 | 对方反应 |
| `analysis` | `string` | 是 | 底层权力与利益拆解 |
| `hidden_cost` | `string` | 是 | 隐性代价 |
| `brief_comment` | `string` | 是 | 折叠查看未选分支时的简评 |

---

## 7. 终局正史揭晓：`HistoricalReveal`

| 字段 | 类型 | 必填 | 约束说明 |
| --- | --- | --- | --- |
| `source` | `string` | 是 | 正史出处（书名·篇目） |
| `era_and_figure` | `string` | 是 | 年代与真实人物 |
| `event_name` | `string` | 是 | 历史事件名 |
| `original_quote` | `string` | 是 | 经 `content/raw_history/` 核验的原典引文 |
| `historical_truth` | `string` | 是 | 当年真相与史实对照 |

---

## 8. 静态校验规则（`scripts/validate_packs.mjs`）

1. 所有必填字段非空，`pack.id` 全局唯一，`scenario.id` 卷内唯一。
2. `entry_node_id` 与所有非 `null` 的 `next_node_id` 无死链；BFS 检查无孤岛；DFS 检查无环路；至少存在一条终局路径。
3. 题型数量校验：`micro_probe` / `single_decision` 为 1 节点且选项数 `5–7`；`multi_round` 为 `3–5` 节点且每节点选项数 `2–4`。
4. 每个剧本至少存在 1 个 `is_historical: true` 选项。
5. 每个选项 `text` 长度严格在 `15–35` 字之间。
6. `state_delta` 引用的键必须在 `initial_state` 中存在。
7. 读局字段去剧透扫描（禁止真实人名、朝代、地名与诱导暗示词）。
