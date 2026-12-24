# 审稿草稿 02：《孤骑赴宴》

- **剧本 ID**：`sc_02_banquet_escape`
- **题型**：`multi_round`（连续博弈 · 3 幕 5 节点 · 每节点 3 选项）
- **熟悉度**：`semi_known`（半熟经典）
- **状态条**：`suspicion`（猜忌，初始 75，inverse: true）、`leverage`（筹码，初始 40）
- **史书原型**：《史记·项羽本纪》——鸿门宴前夜与宴中脱身

## 去剧透与零提示审查
- [x] 不含“刘邦”“项羽”“项伯”“张良”“樊哙”“范增”“项庄”“鸿门”“霸上”“咸阳”“秦末”“西汉”
- [x] 所有选项仅写纯动作/原话，长度严格在 15–35 字之间
- [x] 前两幕不剧透 `historical_reveal`，终局节点才揭晓

## 分支结构
```text
r1_midnight (第一幕 · 夜半急报)
├── opt_1a (is_historical: true) → r2_banquet
├── opt_1b                       → r2_standoff
└── opt_1c                       → r2_standoff

r2_banquet (第二幕 · 次日赴营)
├── opt_2a (is_historical: true) → r3_escape
├── opt_2b                       → r3_escape
└── opt_2c                       → r3_crisis

r2_standoff (第二幕 · 关前对峙)
├── opt_2d                       → r3_escape
├── opt_2e                       → r3_crisis
└── opt_2f                       → r3_crisis

r3_escape (第三幕 · 借故离席) → 全部 null
├── opt_3a (is_historical: true, breakthrough)
├── opt_3b (costly)
└── opt_3c (steady)

r3_crisis (第三幕 · 刀锋合围) → 全部 null
├── opt_3d (steady)
├── opt_3e (dead_end)
└── opt_3f (costly)
```
