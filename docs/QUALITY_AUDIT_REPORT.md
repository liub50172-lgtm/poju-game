# 破局 POJU — 题库反水题自动质检报告（QUALITY_AUDIT_REPORT）

> 由 `npm run audit`（`scripts/audit_quality.mjs`）自动生成。

## 一、全局质检总览

- **当前总题数**：`185`
- **完全零告警精品题数**：`156`（84.3%）
- **命中红线需清洗/剔除题数**：`29`（15.7%）

### 各类红线命中条目统计

| 红线类别 | 命中条数 | 说明 |
| --- | :---: | --- |
| 征兆解法剧透词（`spoiler_hint`） | 64 | 征兆含“只要/就能/必须用/唯有/反过来”等解法暗示 |
| 标题/征兆与选项重合（`spoiler_overlap`） | 39 | 标题或征兆与任一选项出现 4+ 字核心词重合 |
| 弱智/贬义选项词（`strawman_option`） | 36 | 选项含“以为/觉得/只顾/干脆/盲目/妄图”等剧透对错词 |
| 爽文腔与感叹号（`sensational`） | 90 | 处境/征兆/选项含感叹号或浮夸网文词 |
| 地名/朝代泄露（`geo_dynasty`） | 2 | 盲测字段泄露朝代名、年号或标志性地名 |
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
| `batch_09.json` | 第九批 · 中晚唐与五代十国（藩镇割据、宦官、乱世求存） | 14 | 14 | 0 | 100% |
| `batch_10.json` | 第十批 · 北宋官场（变法党争、文官制衡、外交谈判） | 14 | 14 | 0 | 100% |
| `batch_11.json` | 第十一批 · 南宋与辽金（和战博弈、主帅与朝廷猜忌） | 11 | 11 | 0 | 100% |
| `batch_12.json` | 元末与明初 | 13 | 13 | 0 | 100% |
| `batch_13.json` | 明中后期 | 15 | 0 | 15 | 0% |
| `batch_14.json` | 清代政局与世界正史专场 | 14 | 0 | 14 | 0% |

## 三、命中红线题目明细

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

