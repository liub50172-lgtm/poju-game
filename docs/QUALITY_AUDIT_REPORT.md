# 破局 POJU — 题库反水题自动质检报告（QUALITY_AUDIT_REPORT）

> 由 `npm run audit`（`scripts/audit_quality.mjs`）自动生成。

## 一、全局质检总览

- **当前总题数**：`191`
- **完全零告警精品题数**：`114`（59.7%）
- **命中红线需清洗/剔除题数**：`77`（40.3%）

### 各类红线命中条目统计

| 红线类别 | 命中条数 | 说明 |
| --- | :---: | --- |
| 征兆解法剧透词（`spoiler_hint`） | 135 | 征兆含“只要/就能/必须用/唯有/反过来”等解法暗示 |
| 标题/征兆与选项重合（`spoiler_overlap`） | 86 | 标题或征兆与任一选项出现 4+ 字核心词重合 |
| 弱智/贬义选项词（`strawman_option`） | 84 | 选项含“以为/觉得/只顾/干脆/盲目/妄图”等剧透对错词 |
| 爽文腔与感叹号（`sensational`） | 174 | 处境/征兆/选项含感叹号或浮夸网文词 |
| 地名/朝代泄露（`geo_dynasty`） | 5 | 盲测字段泄露朝代名、年号或标志性地名 |
| 选项字数超标（`option_length`） | 0 | 选项超出 8–42 字范围 |

## 二、分批次质检汇总

| 批次文件 | 主题 | 总题数 | 零告警 | 命中红线 | 洁净率 |
| --- | --- | :---: | :---: | :---: | :---: |
| `batch_01.json` | 第一批 · 入门六局 | 6 | 6 | 0 | 100% |
| `batch_02.json` | 第二批 · 十五局扩展（含两道连续博弈与两道罗马正史） | 15 | 15 | 0 | 100% |
| `batch_03.json` | 第三批 · 春秋与战国纵横（游说、质子、合纵连横） | 15 | 15 | 0 | 100% |
| `batch_04.json` | 第四批 · 秦汉风云（君臣猜忌、外戚、边疆与财政） | 15 | 15 | 0 | 100% |
| `batch_05.json` | 第五批 · 三国冷门博弈（谋士暗战与地方豪强） | 15 | 15 | 0 | 100% |
| `batch_06.json` | 第六批 · 两晋与十六国（门阀政治、乱世保族） | 14 | 14 | 0 | 100% |
| `batch_07.json` | 第七批 · 南北朝乱世（权臣更迭、军镇与宫廷求生） | 10 | 10 | 0 | 100% |
| `batch_08.json` | 第八批 · 隋唐前中期（科举、政变、藩镇前夜） | 14 | 14 | 0 | 100% |
| `batch_09.json` | 第九批 · 中晚唐与五代十国（藩镇割据、宦官、乱世求存） | 14 | 6 | 8 | 43% |
| `batch_10.json` | 第十批 · 北宋官场（变法党争、文官制衡、外交谈判） | 14 | 4 | 10 | 29% |
| `batch_11.json` | 第十一批 · 南宋与辽金（和战博弈、主帅与朝廷猜忌） | 15 | 0 | 15 | 0% |
| `batch_12.json` | 元末与明初 | 15 | 0 | 15 | 0% |
| `batch_13.json` | 明中后期 | 15 | 0 | 15 | 0% |
| `batch_14.json` | 清代政局与世界正史专场 | 14 | 0 | 14 | 0% |

## 三、命中红线题目明细

### batch_09.json（第九批 · 中晚唐与五代十国（藩镇割据、宦官、乱世求存）：8 / 14 题命中）

- **114 《罢兵狂潮》**（`sc_114_peidu_huaixi` | 唐宪宗元和十年（公元 815 年）· 裴度与唐宪宗 | 2 项告警：`spoiler_overlap, strawman_option`）
  - [spoiler_overlap] `node_1.omens[1] <-> node_1.opt_a`: 征兆与选项存在 4+ 字重合：监军掣肘
  - [strawman_option] `node_1.opt_f`: 选项含贬义/心理剧透词 "觉得"："觉得还是命更要紧，趁君主刚被吓住悄悄辞去宰相职务告老回乡躲避刺客锋芒"
- **115 《户籍崩溃》**（`sc_115_yangyan_tax` | 唐德宗建中元年（公元 780 年）· 杨炎 | 2 项告警：`spoiler_hint, spoiler_overlap`）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "唯有"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_d`: 征兆与选项存在 4+ 字重合：豪强庄园
- **117 《孤身入虎》**（`sc_117_hanyu_zhenzhou` | 唐穆宗长庆二年（公元 822 年）· 韩愈与王庭凑 | 1 项告警：`sensational`）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "冷笑"
- **118 《库外进奉》**（`sc_118_lijiang_tribute` | 唐宪宗时期（元和年间）· 李绛与唐宪宗 | 1 项告警：`spoiler_overlap`）
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_a`: 征兆与选项存在 4+ 字重合：这批财宝
- **121 《平边顺序》**（`sc_121_wangpu_plan` | 五代后周显德二年（公元 955 年）· 王朴与周世宗柴荣 | 1 项告警：`spoiler_overlap`）
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_a`: 征兆与选项存在 4+ 字重合：草原铁骑
- **122 《哭守府库》**（`sc_122_zhangchengye_treasury` | 五代后唐建立前夕 · 张承业与李存勖 | 1 项告警：`strawman_option`）
  - [strawman_option] `node_1.opt_a`: 选项含贬义/心理剧透词 "敷衍"："偷偷自己克扣一半军饷攒进私人地窖以防万一，嘴上却敷衍大王说库房没钱了"
- **125 《新君临阵》**（`sc_125_chairong_gaoping` | 五代后周显德元年（公元 954 年）· 周世宗柴荣 | 6 项告警：`spoiler_hint, sensational, spoiler_overlap`）
  - [spoiler_hint] `n1_battle.omens[0]`: 征兆含解法提示词 "只要"
  - [sensational] `n1_battle.omens[0]`: 征兆含网文浮夸词 "灰飞烟灭"
  - [spoiler_overlap] `n2_purge.omens[1] <-> n2_purge.o2_spare`: 征兆与选项存在 4+ 字重合：随先帝多、先帝多年
  - [spoiler_overlap] `n2_panic.omens[0] <-> n2_panic.o2p_rebuild`: 征兆与选项存在 4+ 字重合：京城防线
  - [spoiler_overlap] `n3_reform.omens[0] <-> n3_reform.o3_elite`: 征兆与选项存在 4+ 字重合：老弱冗兵
  - [spoiler_overlap] `n3_weak.omens[1] <-> n3_weak.o3w_defend`: 征兆与选项存在 4+ 字重合：核心亲军
- **126 《装傻夺位》**（`sc_126_xuanzong_palace` | 唐宣宗大中时期（公元 846–859 年）· 唐宣宗李忱 | 3 项告警：`sensational, strawman_option, spoiler_overlap`）
  - [sensational] `n2_throne.situation`: 处境含网文浮夸词 "笑眯眯"
  - [strawman_option] `n2_throne.o2_keep_dumb`: 选项含贬义/心理剧透词 "傻"："怕露出锋芒招来太监反扑决定登基后继续彻底装傻盖章，把江山全交给太监管"
  - [spoiler_overlap] `n3_golden.omens[1] <-> n3_golden.o3_preserve`: 征兆与选项存在 4+ 字重合：节俭法度

### batch_10.json（第十批 · 北宋官场（变法党争、文官制衡、外交谈判）：10 / 14 题命中）

- **128 《割地勒索》**（`sc_128_fubi_liao` | 北宋庆历二年（公元 1042 年）· 富弼与辽兴宗 | 1 项告警：`sensational`）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "冷笑"
- **129 《宿怨共事》**（`sc_129_fanzhongyan_lu` | 北宋康定元年（公元 1040 年）· 范仲淹与吕夷简 | 1 项告警：`spoiler_overlap`）
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_b`: 征兆与选项存在 4+ 字重合：京城宰相
- **131 《考场风暴》**（`sc_131_ouyangxiu_exam` | 北宋嘉祐二年（公元 1057 年）· 欧阳修 | 2 项告警：`spoiler_overlap`）
  - [spoiler_overlap] `node_1.omens[1] <-> node_1.opt_b`: 征兆与选项存在 4+ 字重合：险怪之作
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_d`: 征兆与选项存在 4+ 字重合：天下士子
- **132 《界碑之争》**（`sc_132_shenkuo_border` | 北宋熙宁八年（公元 1075 年）· 沈括与辽国使者 | 1 项告警：`strawman_option`）
  - [strawman_option] `node_1.opt_f`: 选项含凑数对比句式 "不查旧档亦不当面反"："不查旧档亦不当面反驳，将对方清单原封寄京请示圣裁"
- **133 《病榻定嗣》**（`sc_133_hanqi_succession` | 北宋嘉祐七年（公元 1062 年）· 韩琦与宋仁宗 | 1 项告警：`sensational`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
- **136 《背后冷语》**（`sc_136_lumengzheng_insult` | 北宋太宗时期 · 吕蒙正 | 1 项告警：`sensational`）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "冷笑"
- **137 《共治底线》**（`sc_137_wenyanbo_cooperate` | 北宋熙宁四年（公元 1071 年）· 文彦博与宋神宗 | 1 项告警：`sensational`）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "兴冲冲"
- **139 《崩殿暗潮》**（`sc_139_lvduan_curtain` | 北宋至道三年（公元 997 年）· 吕端与王继恩 | 1 项告警：`sensational`）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "笑眯眯"
- **140 《黄袍难安》**（`sc_140_zhaokuangyin_cup` | 北宋建隆时期（公元 960–961 年）· 宋太祖赵匡胤 | 3 项告警：`spoiler_hint, spoiler_overlap`）
  - [spoiler_hint] `n2_crisis.omens[0]`: 征兆含解法提示词 "唯有"
  - [spoiler_overlap] `n3_trouble.omens[0] <-> n3_trouble.o3t_stabilize`: 征兆与选项存在 4+ 字重合：前期失误、务实安民
  - [spoiler_overlap] `n3_trouble.omens[1] <-> n3_trouble.o3t_stabilize`: 征兆与选项存在 4+ 字重合：逐步分散
- **141 《新法风暴》**（`sc_141_simaguang_yuanyou` | 北宋元祐年间（公元 1085–1086 年）· 司马光与苏轼 | 2 项告警：`spoiler_overlap`）
  - [spoiler_overlap] `n1_recall.omens[0] <-> n1_recall.o1_select`: 征兆与选项存在 4+ 字重合：确实便民、实便民充、便民充库
  - [spoiler_overlap] `n1_recall.omens[0] <-> n1_recall.o1_sweep_all`: 征兆与选项存在 4+ 字重合：免役法等

### batch_11.json（第十一批 · 南宋与辽金（和战博弈、主帅与朝廷猜忌）：15 / 15 题命中）

- **142 《空城招盗》**（`sc_142_zongze_kaifeng` | 北宋末至南宋初（建炎元年）· 宗泽 | 7 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "干脆"："干脆拿走城内最后一点微薄金银去贿赂北方敌骑头领，求他看在老人份上别再来"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_b`: 征兆与选项存在 4+ 字重合：北方敌骑
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_c`: 征兆与选项存在 4+ 字重合：恩信招抚
- **143 《大江拦敌》**（`sc_143_hanshizhong_river` | 南宋建炎四年（公元 1130 年）· 韩世忠与金兀术 | 8 项告警：`sensational, spoiler_hint, spoiler_overlap, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "疯狂"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "就能"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_b`: 征兆与选项存在 4+ 字重合：八千水师
  - [strawman_option] `node_1.opt_d`: 选项含贬义/心理剧透词 "吓得"："见敌方十万吓得把船开往海口躲，等敌全过江再出来放炮装样"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_f`: 征兆与选项存在 4+ 字重合：八千水师
- **144 《围城劝逃》**（`sc_144_ligang_bianjing` | 北宋靖康元年（公元 1126 年）· 李纲与宋钦宗 | 10 项告警：`sensational, spoiler_hint, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "魂飞魄散"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "必须用"
  - [sensational] `node_1.omens[1]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "以为"："见满朝都在收拾行李劝逃干脆顺势跟着护驾逃往东南，以为留得青山总能再回来"
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "干脆"："见满朝都在收拾行李劝逃干脆顺势跟着护驾逃往东南，以为留得青山总能再回来"
  - [strawman_option] `node_1.opt_c`: 选项含贬义/心理剧透词 "干脆"："干脆劝年轻君主直接把国库金银全打包送到敌营去低头买和平，求对方今晚退兵"
  - ... 其余 2 项同类告警已折叠
- **145 《险关叠射》**（`sc_145_wujie_heshang` | 南宋绍兴元年（公元 1131 年）· 吴玠与金兀术 | 16 项告警：`sensational, geo_dynasty, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "疯狂冒汗"
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "野心勃勃"
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "骄傲狂妄"
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "疯狂"
  - [geo_dynasty] `node_1.situation`: 处境泄露地名/朝代 "蜀地"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - ... 其余 8 项同类告警已折叠
- **146 《无主溃军》**（`sc_146_yuyunwen_caishi` | 南宋绍兴三十一年（公元 1161 年）· 虞允文与完颜亮 | 3 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
- **147 《虚荣入都》**（`sc_147_menggong_luoyang` | 南宋端平元年（公元 1234 年）· 孟珙 | 4 项告警：`sensational, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "狂喜"
  - [sensational] `node_1.opt_c`: 选项含浮夸词 "屠杀"："把刚俘获的旧敌精锐尽数屠杀泄百年仇，绝不考虑收编守防"
  - [strawman_option] `node_1.opt_f`: 选项含贬义/心理剧透词 "以为"："不敢大举进城却派五千小队偷插旗，以为占点便宜无伤大雅"
- **148 《异族重臣》**（`sc_148_xiaotaihou_han` | 辽代中期（统和年间）· 萧绰（萧太后）与韩德让 | 6 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "唯有"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "才能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [strawman_option] `node_1.opt_a`: 选项含贬义/心理剧透词 "干脆"："为了平衡各派干脆将帝国强行切成南北两个完全独立的朝廷各自为政互不干涉"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_f`: 征兆与选项存在 4+ 字重合：本族皇室
- **149 《后方空虚》**（`sc_149_jinshizong_reign` | 金大定元年（公元 1161 年）· 金世宗完颜雍与完颜亮 | 8 项告警：`sensational, spoiler_hint, spoiler_overlap, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "疯狂"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "才能"
  - [sensational] `node_1.omens[1]`: 征兆含网文浮夸词 "炸锅"
  - [spoiler_overlap] `node_1.opt_b`: 与标题存在 4+ 字核心词重合：后方空虚
  - [strawman_option] `node_1.opt_c`: 选项含贬义/心理剧透词 "觉得"："觉得暴君虽然残暴终归还是正统皇帝，老实缩在旧都继续替他催收粮草军饷南送"
  - [strawman_option] `node_1.opt_f`: 选项含贬义/心理剧透词 "干脆"："干脆暗中派使者秘密投靠南方敌国王朝，请求借南方大军打进北方帮自己坐龙椅"
- **150 《营中擒叛》**（`sc_150_xinqiji_fifty` | 南宋绍兴三十二年（公元 1162 年）· 辛弃疾与张安国 | 7 项告警：`sensational, spoiler_hint, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "惊天"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "只要"
  - [sensational] `node_1.omens[1]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_e`: 选项含贬义/心理剧透词 "觉得"："觉得北伐复仇彻底无望干脆带着五十名弟兄躲进深山老林里落草打劫度过余生"
  - [strawman_option] `node_1.opt_e`: 选项含贬义/心理剧透词 "干脆"："觉得北伐复仇彻底无望干脆带着五十名弟兄躲进深山老林里落草打劫度过余生"
- **151 《平原崩防》**（`sc_151_yujie_diaoyu` | 南宋淳祐时期（公元 1242–1253 年）· 余玠 | 6 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "只顾"："不建防御只顾四处强行征发农夫凑齐十万乌合之众，开阔地列阵与草原铁骑对冲"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_b`: 征兆与选项存在 4+ 字重合：草原铁骑
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_f`: 征兆与选项存在 4+ 字重合：山城堡垒
- **152 《农地变牧》**（`sc_152_yelvchucai_tax` | 蒙古太宗时期（公元 1230 年）· 耶律楚材与窝阔台 | 4 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
- **153 《酷暑毒水》**（`sc_153_liuqi_shunchang` | 南宋绍兴十年（公元 1140 年）· 刘錡与金兀术 | 7 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "惊天"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "唯有"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "才能"
  - [sensational] `node_1.omens[1]`: 征兆含网文浮夸词 "惊天"
- **154 《新君急战》**（`sc_154_shihao_longxing` | 南宋隆兴元年（公元 1163 年）· 史浩与宋孝宗 | 3 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.opt_e`: 选项含浮夸词 "冷笑"："冷笑斥北伐为痴梦并力主永向北敌称臣，绝不再提收故土"
- **155 《十二金牌》**（`sc_155_yuefei_gold` | 南宋绍兴十年至十一年（公元 1140–1141 年）· 岳飞、宋高宗与秦桧 | 11 项告警：`sensational, spoiler_overlap, strawman_option`）
  - [sensational] `n1_surge.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n1_surge.situation`: 处境含网文浮夸词 "疯狂"
  - [spoiler_overlap] `n1_surge.omens[1] <-> n1_surge.o1_criticize`: 征兆与选项存在 4+ 字重合：君主立刻
  - [sensational] `n2_plaque.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n2_plaque.omens[1]`: 征兆含网文浮夸词 "屠杀"
  - [spoiler_overlap] `n2_plaque.omens[1] <-> n2_plaque.o2_obey`: 征兆与选项存在 4+ 字重合：奉旨班师
  - [sensational] `n2_clash.omens[0]`: 征兆含网文浮夸词 "血洗"
  - [strawman_option] `n2_clash.o2c_rebel`: 选项含贬义/心理剧透词 "干脆"："被逼红了眼干脆调转马头打着“清君侧、诛奸相”旗号率军反扑京城算总账"
  - ... 其余 3 项同类告警已折叠
- **156 《雪原抗暴》**（`sc_156_aguda_jin` | 金收国时期（公元 1114–1122 年）· 完颜阿骨打 | 14 项告警：`sensational, strawman_option, spoiler_hint`）
  - [sensational] `n1_rebel.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n1_rebel.situation`: 处境含网文浮夸词 "疯狂"
  - [strawman_option] `n1_rebel.o1_defend_forest`: 选项含贬义/心理剧透词 "干脆"："干脆烧掉村落带着全部老弱妇孺躲进无人荒山深林里躲避，打算等强邻自己老死"
  - [sensational] `n2_snow.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `n2_snow.omens[0]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `n2_snow.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `n2_snow.omens[1]`: 征兆文案含感叹号（！/!）
  - [sensational] `n2_delay.situation`: 处境含网文浮夸词 "炸裂"
  - ... 其余 6 项同类告警已折叠

### batch_12.json（元末与明初：15 / 15 题命中）

- **157 《群雄初起》**（`sc_157_zhusheng_nine` | 元末（至正十七年）· 朱升与朱元璋 | 4 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "就能"
- **158 《双虎夹击》**（`sc_158_liuji_chen` | 元末（至正二十三年）· 刘基（刘伯温）与朱元璋 | 9 项告警：`sensational, geo_dynasty, spoiler_hint, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [geo_dynasty] `node_1.situation`: 处境泄露地名/朝代 "江东"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "一举"
  - [spoiler_overlap] `node_1.omens[1] <-> node_1.opt_b`: 征兆与选项存在 4+ 字重合：西边凶枭
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_d`: 征兆与选项存在 4+ 字重合：东边富翁
  - ... 其余 1 项同类告警已折叠
- **159 《猜忌渐起》**（`sc_159_tanghe_retire` | 明洪武年间 · 汤和与朱元璋 | 3 项告警：`sensational, strawman_option`）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "惊天"
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "干脆"："干脆暗中串联另外几位同样提心吊胆的功臣武将，商量先下手武装逼宫自保"
  - [strawman_option] `node_1.opt_e`: 选项含贬义/心理剧透词 "觉得"："觉得自己是君主发小老兄弟交情最铁，放心继续高调握着重兵不肯松手"
- **160 《破都放敌》**（`sc_160_xuda_dadu` | 明洪武元年（公元 1368 年）· 徐达与元顺帝 | 4 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.opt_d`: 选项含浮夸词 "血洗"："下令将四面城门铁桶般死死合围堵绝，誓要破城活捉敌皇哪怕血洗全城巷战"
- **161 《酒席密问》**（`sc_161_songlian_honesty` | 明洪武时期 · 宋濂与朱元璋 | 7 项告警：`sensational, spoiler_hint, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "免死金牌"
  - [strawman_option] `node_1.opt_a`: 选项含贬义/心理剧透词 "吓得"："吓得赶紧扑通跪地大喊昨晚聚会全怪几个坏朋友非要灌自己喝酒，主动攀咬推责"
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "毫不"："毫不隐瞒将昨夜酒席宾客姓名与家常菜色如实逐一禀报，半字不漏"
- **162 《西南边陲》**（`sc_162_muying_yunnan` | 明洪武时期 · 沐英 | 5 项告警：`sensational, spoiler_hint, spoiler_overlap, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_overlap] `node_1.omens[1] <-> node_1.opt_a`: 征兆与选项存在 4+ 字重合：顺从土司
  - [strawman_option] `node_1.opt_e`: 选项含贬义/心理剧透词 "干脆"："干脆上奏说这片大山太穷没油水不如主动放弃送回给旧朝遗党，省心省钱"
- **163 《举棋难定》**（`sc_163_yaoguangxiao_zhu` | 明建文元年（公元 1399 年）· 姚广孝与朱棣 | 4 项告警：`sensational, spoiler_hint, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "疯狂"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "就能"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_a`: 征兆与选项存在 4+ 字重合：年轻朝廷
- **164 《水淹沃野》**（`sc_164_xiayuanji_water` | 明永乐时期（永乐元年至二年）· 夏原吉 | 8 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_a`: 选项含贬义/心理剧透词 "只顾"："不挖泄洪水道只顾着强迫沿途所有农户把自家田埂筑高两丈，各自筑墙挡水自保"
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "嫌"："嫌治水实在太脏太累太难干，只挑几处没淹的干田作表面考察写份报喜折子回京"
  - [spoiler_overlap] `node_1.omens[1] <-> node_1.opt_e`: 征兆与选项存在 4+ 字重合：以工代赈
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_f`: 征兆与选项存在 4+ 字重合：淤塞高过
- **165 《决河困境》**（`sc_165_tuotuo_yellowriver` | 元至正十一年（公元 1351 年）· 脱脱与贾鲁 | 10 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "天翻地覆"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "才能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "才是真正"
  - [strawman_option] `node_1.opt_a`: 选项含贬义/心理剧透词 "干脆"："干脆只下令把大河沿岸几百座城池周围百姓全迁进荒山，彻底放弃沿河所有农田"
  - [strawman_option] `node_1.opt_c`: 选项含贬义/心理剧透词 "敷衍"："仅敷衍修补一处小缺口而拒不疏通淤死的主河道，凑合着先混过今年秋收交差"
  - ... 其余 2 项同类告警已折叠
- **166 《城头悬像》**（`sc_166_tiexuan_jinan` | 明建文二年（公元 1400 年）· 铁铉与朱棣 | 6 项告警：`sensational, spoiler_hint, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "野心勃勃"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_a`: 选项含贬义/心理剧透词 "天真"："派信使真开城门出面献上投降书，天真寄望皇叔看在同朝文官面子上保全百姓"
  - [strawman_option] `node_1.opt_e`: 选项含贬义/心理剧透词 "觉得"："觉得几千兵实在挡不住几十万大军，连夜偷偷放弃咽喉大城撤回南方首都自保"
- **167 《平叛查党》**（`sc_167_yangshiqi_hanwang` | 明宣德元年（公元 1426 年）· 杨士奇与明宣宗 | 7 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "反过来"
  - [strawman_option] `node_1.opt_a`: 选项含贬义/心理剧透词 "干脆"："劝新君干脆彻底恢复先祖强藩旧制、不收回任何亲王护卫重兵以表仁慈"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_c`: 征兆与选项存在 4+ 字重合：另一位亲、一位亲叔
  - [spoiler_overlap] `node_1.omens[1] <-> node_1.opt_c`: 征兆与选项存在 4+ 字重合：另一位亲、一位亲叔
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_f`: 征兆与选项存在 4+ 字重合：另一位亲、一位亲叔
  - [spoiler_overlap] `node_1.omens[1] <-> node_1.opt_f`: 征兆与选项存在 4+ 字重合：另一位亲、一位亲叔
- **168 《蛮烟治理》**（`sc_168_sayyid_yunnan` | 元至元时期（公元 1274 年）· 赛典赤·赡思丁 | 5 项告警：`sensational, spoiler_hint, spoiler_overlap, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_a`: 征兆与选项存在 4+ 字重合：严禁驻军
  - [strawman_option] `node_1.opt_d`: 选项含贬义/心理剧透词 "觉得"："觉得这里太落后没法管干脆什么也不干，每天闭门在省府里喝茶算账熬到调走"
  - [strawman_option] `node_1.opt_d`: 选项含贬义/心理剧透词 "干脆"："觉得这里太落后没法管干脆什么也不干，每天闭门在省府里喝茶算账熬到调走"
- **169 《新主入城》**（`sc_169_taoan_join` | 元末（至正十五年）· 陶安与朱元璋 | 8 项告警：`sensational, spoiler_hint, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "只要"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "就能"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_d`: 征兆与选项存在 4+ 字重合：安抚百姓
  - [sensational] `node_1.opt_e`: 选项含浮夸词 "屠杀"："劝首领趁刚打下这座富城立刻屠杀前朝所有旧官吏并烧光旧档案账簿立威"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_f`: 征兆与选项存在 4+ 字重合：不杀不掠
- **170 《巨舰压境》**（`sc_170_zhuyuanzhang_poyang` | 元末（至正二十三年 / 公元 1363 年）· 朱元璋与陈友谅 | 15 项告警：`sensational, spoiler_overlap, strawman_option, geo_dynasty, spoiler_hint`）
  - [sensational] `n1_clash.situation`: 处境文案含感叹号（！/!）
  - [spoiler_overlap] `n1_clash.omens[0] <-> n1_clash.o1_fire`: 征兆与选项存在 4+ 字重合：满干草火、干草火油
  - [strawman_option] `n1_clash.o1_flee`: 选项含贬义/心理剧透词 "吓得"："刚一看见敌方如山巨舰就吓得立刻下令全军撤退逃回老巢，弃那座孤城于不顾"
  - [sensational] `n2_blockade.situation`: 处境文案含感叹号（！/!）
  - [geo_dynasty] `n2_blockade.omens[0]`: 征兆泄露地名/朝代 "江东"
  - [spoiler_overlap] `n2_blockade.omens[0] <-> n2_blockade.o2_peace_talk`: 征兆与选项存在 4+ 字重合：几十万人
  - [sensational] `n3_victory.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n3_victory.situation`: 处境含网文浮夸词 "惊天"
  - ... 其余 7 项同类告警已折叠
- **171 《装疯避刃》**（`sc_171_zhudi_jingnan` | 明建文元年至永乐时期（公元 1399–1424 年）· 朱棣 | 13 项告警：`sensational, spoiler_hint, strawman_option`）
  - [sensational] `n1_act.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `n1_act.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `n1_act.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `n2_strike.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `n2_strike.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `n2_strike.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `n2_strike.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `n2_strike.o2_stop_talk`: 选项含贬义/心理剧透词 "嫌"："嫌打仗太累主动派使者向年轻朝廷求和，只求把北方边镇永远封给你"
  - ... 其余 5 项同类告警已折叠

### batch_13.json（明中后期：15 / 15 题命中）

- **172 《酒边离间》**（`sc_172_yangyiqing_liujin` | 明正德五年（公元 1510 年）· 杨一清与张永 | 3 项告警：`spoiler_hint, strawman_option`）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "唯有"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "才能"
  - [strawman_option] `node_1.opt_e`: 选项含贬义/心理剧透词 "只顾"："趁他醉酒只顾附和痛骂京城权阉贪婪，却不提任何具体退路与动手办法"
- **173 《败兵重整》**（`sc_173_qijiguang_yiwu` | 明嘉靖时期（公元 1559 年）· 戚继光 | 5 项告警：`spoiler_hint, spoiler_overlap, strawman_option`）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "唯有"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "才能"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_c`: 征兆与选项存在 4+ 字重合：有世袭卫
  - [strawman_option] `node_1.opt_e`: 选项含贬义/心理剧透词 "干脆"："干脆上疏请求朝廷彻底撤防内迁，把沿海数十里肥沃良田村镇全部烧毁弃守"
- **174 《权门伴食》**（`sc_174_xujie_yansong` | 明嘉靖二十八年至四十一年 · 徐阶与严嵩 | 2 项告警：`strawman_option, sensational`）
  - [strawman_option] `node_1.opt_d`: 选项含贬义/心理剧透词 "一气之下"："一气之下递上辞呈告老还乡，声称不愿继续留在污浊官场与贪婪奸臣共事"
  - [sensational] `node_1.opt_f`: 选项含浮夸词 "冷笑"："冷笑不语既不表态捧场也不愿答话，当场转身拂袖离开留对方独自尴尬"
- **175 《崩宫擒虎》**（`sc_175_yangtinghe_jiangbin` | 明正德十六年（公元 1521 年）· 杨廷和与江彬 | 7 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "血海"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "只要"
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "慢慢"："任由此人继续统领边军留守京师，寄望新君登基后再慢慢劝解"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_f`: 征兆与选项存在 4+ 字重合：太后懿旨
- **176 《抬棺直谏》**（`sc_176_hairui_zhian` | 明嘉靖四十五年（公元 1566 年）· 海瑞与明世宗 | 4 项告警：`spoiler_hint, strawman_option`）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [strawman_option] `node_1.opt_c`: 选项含贬义/心理剧透词 "嫌"："嫌在朝堂上奏实在太危险没用，索性悄悄辞掉六品小官回老家种地冷眼旁观"
  - [strawman_option] `node_1.opt_c`: 选项含贬义/心理剧透词 "索性"："嫌在朝堂上奏实在太危险没用，索性悄悄辞掉六品小官回老家种地冷眼旁观"
  - [strawman_option] `node_1.opt_f`: 选项含贬义/心理剧透词 "慢慢"："顺着满朝奉承风气写一篇华丽贺表歌颂仙丹祥瑞，指望先升大官再慢慢劝谏"
- **177 《叛孙敲门》**（`sc_177_gaogong_anda` | 明隆庆四年至五年（公元 1570–1571 年）· 高拱、张居正与俺答汗 | 5 项告警：`sensational, spoiler_hint, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "就能"
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "干脆"："趁老汗急寻爱孙之机干脆封少年为草原新汗，立刻派几万疲兵护送他强攻夺位"
  - [strawman_option] `node_1.opt_f`: 选项含贬义/心理剧透词 "妄图"："将少年死死锁入京城地牢永不放归，妄图靠强硬扣押无限期敲诈草原割地"
- **178 《独相补缝》**（`sc_178_yexianggao_guoben` | 明万历三十五年至四十二年 · 叶向高与明神宗 | 4 项告警：`sensational, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "疯狂"
  - [sensational] `node_1.omens[1]`: 征兆含网文浮夸词 "惊天"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_d`: 征兆与选项存在 4+ 字重合：年轻言官
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_e`: 征兆与选项存在 4+ 字重合：年轻言官
- **179 《孤城扛炮》**（`sc_179_yuanchonghuan_ningyuan` | 明天启六年（公元 1626 年）· 袁崇焕与努尔哈赤 | 3 项告警：`spoiler_hint, spoiler_overlap`）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "只要"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_b`: 征兆与选项存在 4+ 字重合：西洋重炮、洋重炮轰
- **180 《双帅互掣》**（`sc_180_xiongtingbi_liaodong` | 明天启元年至二年（公元 1621–1622 年）· 熊廷弼与王化贞 | 5 项告警：`sensational, spoiler_hint, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[1]`: 征兆含网文浮夸词 "一锅端"
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "干脆"："既然言官都在骂你胆小，干脆赌气交出全部精兵陪他一起跨河去打一场豪赌"
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "赌气"："既然言官都在骂你胆小，干脆赌气交出全部精兵陪他一起跨河去打一场豪赌"
- **181 《筑城前推》**（`sc_181_sunchengzong_guanning` | 明天启二年至五年（公元 1622–1625 年）· 孙承宗 | 4 项告警：`spoiler_hint, sensational, strawman_option`）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "妄图"："激进跃进率领主力一口气孤军奔袭八百里直扑敌方老巢，妄图毕其功于一役"
  - [sensational] `node_1.opt_c`: 选项含浮夸词 "疯狂"："不裁汰吃空饷的老弱杂兵，只管伸手向早已枯竭的国库疯狂加倍讨要巨额军饷"
- **182 《新厂惊魂》**（`sc_182_shanglu_xichang` | 明成化十三年（公元 1477 年）· 商辂与汪直 | 4 项告警：`sensational, spoiler_hint, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "魂飞魄散"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [strawman_option] `node_1.opt_c`: 选项含贬义/心理剧透词 "干脆"："干脆暗中串联京城地痞刺客趁夜潜入新衙门放火行刺，企图用暴力私斗除掉宠臣"
- **183 《双寇互疑》**（`sc_183_huzongxian_wokou` | 明嘉靖时期（公元 1556–1557 年）· 胡宗宪 | 2 项告警：`spoiler_hint, sensational`）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
- **184 《同僚去留》**（`sc_184_lidongyang_liujin` | 明正德元年至五年（公元 1506–1510 年）· 李东阳与刘瑾 | 9 项告警：`sensational, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "得意洋洋"
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "冷笑"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_a`: 选项含贬义/心理剧透词 "干脆"："独留下来却干脆从此闭门装病天天躺平不理政事，拒绝阅批黑名单也绝不救人"
  - [spoiler_overlap] `node_1.omens[1] <-> node_1.opt_c`: 征兆与选项存在 4+ 字重合：委蛇周旋
  - [strawman_option] `node_1.opt_e`: 选项含贬义/心理剧透词 "毫不"："既留下来却天天在公堂上拍桌怒骂权阉狗贼，丝毫不懂低调收敛还想强行硬刚"
  - [strawman_option] `node_1.opt_f`: 选项含贬义/心理剧透词 "干脆"："既然留下来便彻底投靠权阉干脆替他撰写酷刑黑名单，主动陷害旧友表忠求升官"
  - ... 其余 1 项同类告警已折叠
- **185 《十年变法》**（`sc_185_zhangjuzheng_reform` | 明万历元年至十年（公元 1573–1582 年）· 张居正与冯保 | 24 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `n1_entry.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n1_entry.situation`: 处境含网文浮夸词 "疯狂"
  - [spoiler_hint] `n1_entry.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `n1_entry.omens[0]`: 征兆文案含感叹号（！/!）
  - [sensational] `n1_entry.omens[1]`: 征兆含网文浮夸词 "惊天"
  - [strawman_option] `n1_entry.o1_clean`: 选项含贬义/心理剧透词 "慢慢"："严守文官清高拒联太监，仅靠在朝堂慢慢写温和建议折子等待自然升迁"
  - [sensational] `n2_push.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n2_push.situation`: 处境含网文浮夸词 "炸锅"
  - ... 其余 16 项同类告警已折叠
- **186 《仓促平叛》**（`sc_186_wangyangming_chenhao` | 明正德十四年至十五年（公元 1519–1520 年）· 王守仁（王阳明） | 24 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `n1_entry.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n1_entry.situation`: 处境含网文浮夸词 "惊天"
  - [spoiler_hint] `n1_entry.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `n1_entry.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `n1_entry.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `n1_entry.o1_wait`: 选项含贬义/心理剧透词 "慢慢"："连夜八百里写信给京城朝廷慢慢请示调兵批复，自己躲在安全山城静候圣旨"
  - [sensational] `n2_deceive.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `n2_deceive.omens[0]`: 征兆含解法提示词 "反过来"
  - ... 其余 16 项同类告警已折叠

### batch_14.json（清代政局与世界正史专场：14 / 14 题命中）

- **187 《暗税死结》**（`sc_187_yongzheng_huohao` | 清雍正二年（公元 1724 年）· 雍正帝（爱新觉罗·胤禛） | 6 项告警：`sensational, spoiler_hint, spoiler_overlap, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_c`: 征兆与选项存在 4+ 字重合：发给官员、给官员高、官员高额
  - [strawman_option] `node_1.opt_d`: 选项含贬义/心理剧透词 "干脆"："干脆维持现状睁一只眼闭一只眼，只偶尔抓几个倒霉贪官抄家补一下中央国库"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_f`: 征兆与选项存在 4+ 字重合：费收归省、收归省库、高额办公
- **188 《垄断僵局》**（`sc_188_taoshu_piaoyan` | 清道光十一年至十二年（公元 1831–1832 年）· 陶澍 | 8 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_a`: 选项含贬义/心理剧透词 "毫不"："维持旧牌照垄断丝毫不动，改派数万重兵把守盐场码头严抓私盐并重刑处死"
  - [strawman_option] `node_1.opt_c`: 选项含贬义/心理剧透词 "干脆"："为了凑足上交指标干脆强行向每户穷苦百姓按人头硬性摊派高价官盐，不买便抓"
  - [strawman_option] `node_1.opt_d`: 选项含贬义/心理剧透词 "干脆"："怕得罪特权盐商背后京城靠山干脆不碰改革，只暗地里向盐商低头索点分红了事"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_e`: 征兆与选项存在 4+ 字重合：垄断牌照、领票自由、票自由贩
- **189 《黑烟逼门》**（`sc_189_linzexu_humen` | 清道光十九年至二十年（公元 1839–1840 年）· 林则徐 | 6 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "才能"
  - [sensational] `node_1.opt_a`: 选项含浮夸词 "小丑"："虽没收销毁毒物却不屑看外报，坚称对方不过是不堪一击的小丑"
  - [sensational] `node_1.opt_f`: 选项含浮夸词 "吓破胆"："被坚船利炮吓破胆，放弃禁毒任由毒物白银照旧流动换取和平"
- **190 《初败围剿》**（`sc_190_zengguofan_jinggang` | 清咸丰四年（公元 1854 年）· 曾国藩 | 7 项告警：`sensational, spoiler_hint, spoiler_overlap, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "惨不忍睹"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "才能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_d`: 征兆与选项存在 4+ 字重合：地方官僚
  - [strawman_option] `node_1.opt_f`: 选项含贬义/心理剧透词 "妄图"："不复盘失误而红眼逼残兵再冲一次，妄图明天就捞回输掉的面子"
- **191 《双防之争》**（`sc_191_zuozongtang_xinjiang` | 清光绪元年至四年（公元 1875–1878 年）· 左宗棠 | 3 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "反过来"
- **192 《荒唐宣战》**（`sc_192_zhangzhidong_hubao` | 清光绪二十六年（公元 1900 年）· 刘坤一、张之洞与李鸿章 | 6 项告警：`sensational, spoiler_hint, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "必须用"
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_a`: 征兆与选项存在 4+ 字重合：周边督抚
- **193 《弃城诱舰》**（`sc_193_themistocles_salamis` | 公元前 480 年 · 地米斯托克利与薛西斯一世 | 11 项告警：`sensational, geo_dynasty, spoiler_hint, spoiler_overlap, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [geo_dynasty] `node_1.situation`: 处境泄露地名/朝代 "亚欧"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [sensational] `node_1.omens[0]`: 征兆含网文浮夸词 "碾成"
  - [sensational] `node_1.omens[1]`: 征兆文案含感叹号（！/!）
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_a`: 征兆与选项存在 4+ 字重合：陆上城墙
  - [sensational] `node_1.opt_b`: 选项含浮夸词 "吓破胆"："顺从吓破胆的盟友提议主动放弃海峡防线，把舰队全部撤进宽阔外海迎战"
  - ... 其余 3 项同类告警已折叠
- **194 《焚城之夜》**（`sc_194_theodora_nika` | 公元 532 年 · 拜占庭皇后狄奥多拉与查士丁尼一世 | 4 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "惊天"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "只要"
  - [sensational] `node_1.omens[1]`: 征兆文案含感叹号（！/!）
- **195 《献冠诱局》**（`sc_195_belisarius_ravenna` | 公元 540 年 · 拜占庭名将贝利撒留 | 8 项告警：`sensational, spoiler_hint, strawman_option, spoiler_overlap`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "惊天"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_c`: 选项含贬义/心理剧透词 "干脆"："干脆写信直接向多疑皇帝告发自己“敌国要我当皇帝”，请皇帝立刻换人来接班"
  - [spoiler_overlap] `node_1.omens[1] <-> node_1.opt_c`: 征兆与选项存在 4+ 字重合：多疑皇帝
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_d`: 征兆与选项存在 4+ 字重合：敌国王冠、装默许接、开城缴械
- **196 《教派红线》**（`sc_196_richelieu_thirtyyears` | 公元 1631–1642 年 · 法国红衣主教黎塞留 | 6 项告警：`sensational, spoiler_hint, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "疯狂"
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "怒吼"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [strawman_option] `node_1.opt_b`: 选项含贬义/心理剧透词 "索性"："为了安抚国内虔诚派索性放任境内各路武装贵族借宗教名义继续割据自治"
- **197 《败国席位》**（`sc_197_talleyrand_vienna` | 公元 1814–1815 年 · 法国外交大臣塔列朗 | 6 项告警：`sensational, spoiler_hint`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "就能"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [spoiler_hint] `node_1.omens[1]`: 征兆含解法提示词 "就能"
  - [sensational] `node_1.opt_c`: 选项含浮夸词 "怒吼"："拍桌怒吼声称本国绝不屈服，誓言休养生息十年后再发动战争彻底报复四强"
- **198 《弃都存军》**（`sc_198_kutuzov_moscow` | 公元 1812 年 · 俄国元帅库图佐夫与拿破仑 | 6 项告警：`sensational, spoiler_hint, spoiler_overlap, strawman_option`）
  - [sensational] `node_1.situation`: 处境文案含感叹号（！/!）
  - [sensational] `node_1.situation`: 处境含网文浮夸词 "怒吼"
  - [spoiler_hint] `node_1.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `node_1.omens[0]`: 征兆文案含感叹号（！/!）
  - [spoiler_overlap] `node_1.omens[0] <-> node_1.opt_b`: 征兆与选项存在 4+ 字重合：在古都城、背河死战
  - [strawman_option] `node_1.opt_f`: 选项含贬义/心理剧透词 "毫不"："假装弃守却把全部老弱伤病与满库粮仓原封不动留给敌军，丝毫不做疏散清空"
- **199 《幼主擒虎》**（`sc_199_kangxi_aobai` | 清康熙八年（公元 1669 年）· 康熙帝（玄烨）与鳌拜 | 22 项告警：`sensational, spoiler_hint, spoiler_overlap, strawman_option`）
  - [sensational] `n1_entry.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n1_entry.situation`: 处境含网文浮夸词 "冷笑"
  - [sensational] `n1_entry.situation`: 处境含网文浮夸词 "咆哮"
  - [spoiler_hint] `n1_entry.omens[0]`: 征兆含解法提示词 "反过来"
  - [sensational] `n1_entry.omens[0]`: 征兆文案含感叹号（！/!）
  - [sensational] `n2_trap.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n2_trap.omens[0]`: 征兆文案含感叹号（！/!）
  - [spoiler_hint] `n2_trap.omens[1]`: 征兆含解法提示词 "只要"
  - ... 其余 14 项同类告警已折叠
- **200 《胜后刹车》**（`sc_200_bismarck_nikolsburg` | 公元 1866–1871 年 · 俾斯麦（铁血宰相） | 27 项告警：`sensational, strawman_option, spoiler_overlap, geo_dynasty, spoiler_hint`）
  - [sensational] `n1_entry.situation`: 处境文案含感叹号（！/!）
  - [sensational] `n1_entry.omens[0]`: 征兆文案含感叹号（！/!）
  - [sensational] `n1_entry.omens[0]`: 征兆含网文浮夸词 "疯狗"
  - [strawman_option] `n1_entry.o1_annex_all`: 选项含贬义/心理剧透词 "索性"："索性发誓彻底吞并灭亡整座古老霸主帝国全境，强行把千万异族人口塞进版图"
  - [spoiler_overlap] `n1_entry.omens[0] <-> n1_entry.o1_annex_all`: 征兆与选项存在 4+ 字重合：老霸主帝、霸主帝国
  - [sensational] `n2_peace.situation`: 处境文案含感叹号（！/!）
  - [geo_dynasty] `n2_peace.situation`: 处境泄露地名/朝代 "欧洲"
  - [spoiler_hint] `n2_peace.omens[0]`: 征兆含解法提示词 "就能"
  - ... 其余 19 项同类告警已折叠

