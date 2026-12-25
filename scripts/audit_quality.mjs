#!/usr/bin/env node
/**
 * 破局 POJU — 反水题自动质检脚本
 * 逐题检查 5 项红线并生成 docs/QUALITY_AUDIT_REPORT.md：
 * 1. 剧透检查：title / omens 与任一选项存在连续 4 字及以上核心词重合，或 omens 含解法提示句式
 * 2. 弱智选项词检查：options[].text 含贬义/心理剧透词或“不排/不顾……而……”等凑数句式
 * 3. 爽文腔检查：situation / omens / options[].text 含感叹号（！/!）或浮夸网文词
 * 4. 地名/朝代泄露检查：situation / omens 含常见朝代名、年号或标志性地名
 * 5. 选项长度检查：options[].text 超出 8–42 字范围
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const BATCHES_DIR = path.resolve(ROOT_DIR, 'src/data/batches');
const REPORT_PATH = path.resolve(ROOT_DIR, 'docs/QUALITY_AUDIT_REPORT.md');

// 1. 征兆解法提示词（signals 禁给解法）
const OMEN_HINT_PATTERNS = [
  '只要', '就能', '必须用', '唯有', '才能', '反过来',
  '唯一办法', '唯一出路', '唯一生路', '唯一解法', '唯一胜招', '唯一退路',
  '唯一选择', '免死金牌', '最佳', '必胜', '一定能', '肯定能',
  '一举', '才是真正', '才是唯一', '才是顶层', '才是正途',
  '不如直接', '不如改', '应该立刻', '不妨',
];

// 2. 弱智/贬义/心理剧透选项词
const STRAWMAN_WORDS = [
  '以为', '觉得', '只顾', '盲目', '妄图', '毫不', '竟然', '干脆',
  '愚蠢', '胡乱', '敷衍', '赌气', '慢慢', '异想天开',
  '天真', '一气之下', '嫌', '懒得', '索性', '吓得', '明知', '蠢', '傻',
];
const STRAWMAN_REGEX = /不(?:排|顾|管|听|看|查|理|分|问|思|经)[^，。、；：\s]{1,10}(?:而|却|反|就|直接)/;

// 3. 爽文腔与网文浮夸词
const SENSATIONAL_WORDS = [
  '疯狂冒汗', '野心勃勃', '骄傲狂妄', '射成刺猬', '惊呆', '彻底吓傻',
  '吓破胆', '魂飞魄散', '腿都软了', '笑开了花', '傻眼', '看傻了眼',
  '狗血淋头', '一锅端', '送人头', '碾碎', '碾成', '降维', '封神',
  '绝杀', '炸裂', '打脸', '疯狗', '铁刺猬', '惊天', '天翻地覆',
  '惨不忍睹', '炸锅', '气得脸色发青', '得意洋洋', '气急败坏',
  '大喜过望', '兴冲冲', '乐呵呵', '笑眯眯', '哈哈大笑', '冷笑',
  '狂喜', '狂呼', '疯狂', '怒吼', '咆哮', '嗷嗷', '一文不值', '黄花菜',
  '小丑', '血海', '血洗', '屠杀', '死无葬身', '灰飞烟灭', '如雷',
];

// 4. 常见朝代名、年号、国号与标志性地名/国名
const GEO_DYNASTY_WORDS = [
  // 朝代 / 政权 / 年号
  '夏朝', '商朝', '周朝', '西周', '东周', '春秋', '战国', '秦朝', '大秦',
  '汉朝', '西汉', '东汉', '大汉', '汉末', '三国', '曹魏', '蜀汉', '东吴',
  '西晋', '东晋', '两晋', '十六国', '南北朝', '北魏', '东魏', '西魏',
  '北齐', '北周', '刘宋', '南齐', '南梁', '南陈', '隋朝', '大隋',
  '唐朝', '大唐', '武周', '五代', '十国', '宋朝', '北宋', '南宋', '大宋',
  '辽国', '大辽', '金国', '大金', '西夏', '元朝', '大元', '蒙古',
  '明朝', '大明', '清朝', '大清', '清廷', '后金', '瓦剌', '契丹', '女真', '突厥', '鲜卑', '匈奴', '回纥', '吐蕃',
  '建安', '贞观', '开元', '熙宁', '绍兴', '洪武', '永乐', '正统', '成化',
  '正德', '嘉靖', '隆庆', '万历', '天启', '崇祯', '康熙', '雍正', '乾隆', '道光', '咸丰', '光绪',
  // 标志性地名 / 区域 / 国名
  '蜀地', '巴蜀', '关中', '长安', '洛阳', '金陵', '南京', '北京', '汴京', '开封',
  '临安', '杭州', '成都', '襄阳', '荆州', '汉中', '凉州', '幽州', '并州', '益州',
  '徐州', '扬州', '江南', '江东', '江淮', '辽东', '山海关', '宁远', '广宁', '锦州',
  '河北', '河南', '山东', '山西', '陕西', '四川', '云南', '广东', '广西', '福建',
  '浙江', '湖南', '湖北', '江西', '新疆', '西藏', '大都', '北平', '燕京', '咸阳',
  '邯郸', '邺城', '许昌', '建康', '太原', '淮南', '淮北', '河西', '陇右', '岭南',
  '燕云', '幽云', '潼关', '函谷关', '虎门', '靖港', '义乌', '南昌', '济南', '凤阳',
  '雅典', '波斯', '萨拉米斯', '罗马', '拜占庭', '君士坦丁堡', '拉文纳', '威尼斯',
  '法国', '俄国', '莫斯科', '维也纳', '普鲁士', '奥地利', '瑞典', '欧洲', '欧陆', '亚欧',
];

// 通用高频结构词，避免 4 字重叠检查产生无意义噪音
const GENERIC_4CHAR_IGNORE = new Set([
  '朝廷大军', '所有大臣', '满朝文武', '全部兵力', '全部兵马', '全部粮草',
  '年轻君主', '年轻皇帝', '手握重兵', '地方官员', '开国君主', '大军压境',
  '按兵不动', '主动出击', '亲自出面', '派人秘密', '立刻下令', '当众宣布',
  '保持沉默', '兵权交出', '交出兵权', '主动请辞', '严厉斥责',
]);

function countChars(str) {
  return Array.from(String(str ?? '').trim()).length;
}

/**
 * 提取纯汉字连续片段，检查 textA 与 textB 是否存在长度 >= 4 的公共子串
 */
function findFourCharOverlaps(sourceText, optionText) {
  const cleanSrc = String(sourceText ?? '').replace(/[^\u4e00-\u9fff]/g, ' ');
  const cleanOpt = String(optionText ?? '').replace(/[^\u4e00-\u9fff]/g, ' ');
  const srcSegs = cleanSrc.split(' ').filter((s) => s.length >= 4);
  const optSegs = cleanOpt.split(' ').filter((s) => s.length >= 4);
  const hits = new Set();

  for (const sSeg of srcSegs) {
    for (let i = 0; i <= sSeg.length - 4; i += 1) {
      const sub = sSeg.slice(i, i + 4);
      if (GENERIC_4CHAR_IGNORE.has(sub)) continue;
      for (const oSeg of optSegs) {
        if (oSeg.includes(sub)) {
          hits.add(sub);
        }
      }
    }
  }
  return Array.from(hits);
}

function auditScenario(fileName, sc) {
  const issues = []; // { rule, location, detail }
  const pushIssue = (rule, location, detail) => {
    issues.push({ rule, location, detail });
  };

  // 检查标题本身是否含感叹号/浮夸词/地名朝代
  if (/[！!]/.test(sc.title ?? '')) {
    pushIssue('sensational', 'title', `标题含感叹号："${sc.title}"`);
  }
  for (const w of GEO_DYNASTY_WORDS) {
    if ((sc.title ?? '').includes(w)) {
      pushIssue('geo_dynasty', 'title', `标题泄露地名/朝代 "${w}"`);
    }
  }

  for (const node of sc.nodes ?? []) {
    const nLoc = node.id ?? 'node';
    const situation = String(node.situation ?? '');
    const omens = Array.isArray(node.omens) ? node.omens : [];
    const options = Array.isArray(node.options) ? node.options : [];

    // Rule 3: 爽文腔检查（situation）
    if (/[！!]/.test(situation)) {
      pushIssue('sensational', `${nLoc}.situation`, '处境文案含感叹号（！/!）');
    }
    for (const w of SENSATIONAL_WORDS) {
      if (situation.includes(w)) {
        pushIssue('sensational', `${nLoc}.situation`, `处境含网文浮夸词 "${w}"`);
      }
    }

    // Rule 4: 地名/朝代泄露（situation）
    for (const w of GEO_DYNASTY_WORDS) {
      if (situation.includes(w)) {
        pushIssue('geo_dynasty', `${nLoc}.situation`, `处境泄露地名/朝代 "${w}"`);
      }
    }

    // 检查 omens
    const omenCombinedList = [];
    omens.forEach((omen, idx) => {
      const oLoc = `${nLoc}.omens[${idx}]`;
      const oText = `${omen?.title ?? ''} ${omen?.detail ?? ''}`;
      omenCombinedList.push({ loc: oLoc, text: oText });

      // Rule 1: 征兆解法提示句式
      for (const hint of OMEN_HINT_PATTERNS) {
        if (oText.includes(hint)) {
          pushIssue('spoiler_hint', oLoc, `征兆含解法提示词 "${hint}"`);
        }
      }

      // Rule 3: 征兆感叹号与浮夸词
      if (/[！!]/.test(oText)) {
        pushIssue('sensational', oLoc, '征兆文案含感叹号（！/!）');
      }
      for (const w of SENSATIONAL_WORDS) {
        if (oText.includes(w)) {
          pushIssue('sensational', oLoc, `征兆含网文浮夸词 "${w}"`);
        }
      }

      // Rule 4: 征兆地名/朝代泄露
      for (const w of GEO_DYNASTY_WORDS) {
        if (oText.includes(w)) {
          pushIssue('geo_dynasty', oLoc, `征兆泄露地名/朝代 "${w}"`);
        }
      }
    });

    // 检查 options
    for (const opt of options) {
      const optId = opt?.id ?? 'opt';
      const optLoc = `${nLoc}.${optId}`;
      const optText = String(opt?.text ?? '');

      // Rule 5: 选项长度 8–42 字
      const len = countChars(optText);
      if (len < 8 || len > 42) {
        pushIssue('option_length', optLoc, `选项字数为 ${len}，超出 8–42 字范围`);
      }

      // Rule 2: 弱智/贬义/心理剧透选项词
      for (const w of STRAWMAN_WORDS) {
        if (optText.includes(w)) {
          pushIssue('strawman_option', optLoc, `选项含贬义/心理剧透词 "${w}"："${optText}"`);
        }
      }
      const regexMatch = optText.match(STRAWMAN_REGEX);
      if (regexMatch) {
        pushIssue('strawman_option', optLoc, `选项含凑数对比句式 "${regexMatch[0]}"："${optText}"`);
      }

      // Rule 3: 选项感叹号与浮夸词
      if (/[！!]/.test(optText)) {
        pushIssue('sensational', optLoc, `选项含感叹号："${optText}"`);
      }
      for (const w of SENSATIONAL_WORDS) {
        if (optText.includes(w)) {
          pushIssue('sensational', optLoc, `选项含浮夸词 "${w}"："${optText}"`);
        }
      }

      // Rule 1: title 与选项 4+ 字重合
      const titleOverlaps = findFourCharOverlaps(sc.title, optText);
      if (titleOverlaps.length > 0) {
        pushIssue('spoiler_overlap', `${optLoc}`, `与标题存在 4+ 字核心词重合：${titleOverlaps.join('、')}`);
      }

      // Rule 1: omens 与选项 4+ 字重合
      for (const om of omenCombinedList) {
        const overlaps = findFourCharOverlaps(om.text, optText);
        if (overlaps.length > 0) {
          pushIssue('spoiler_overlap', `${om.loc} <-> ${optLoc}`, `征兆与选项存在 4+ 字重合：${overlaps.slice(0, 3).join('、')}`);
        }
      }
    }
  }

  return issues;
}

function main() {
  if (!fs.existsSync(BATCHES_DIR)) {
    console.error(`❌ 未找到题库目录：${BATCHES_DIR}`);
    process.exit(1);
  }

  const batchFiles = fs
    .readdirSync(BATCHES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort((a, b) => a.localeCompare(b, 'en'));

  let totalScenarios = 0;
  let cleanScenarios = 0;
  let flaggedScenarios = 0;

  const ruleTotals = {
    spoiler_hint: 0,
    spoiler_overlap: 0,
    strawman_option: 0,
    sensational: 0,
    geo_dynasty: 0,
    option_length: 0,
  };

  const batchReports = [];

  for (const fileName of batchFiles) {
    const raw = fs.readFileSync(path.join(BATCHES_DIR, fileName), 'utf8');
    const batch = JSON.parse(raw);
    const scenarios = Array.isArray(batch.scenarios) ? batch.scenarios : [];

    let bClean = 0;
    let bFlagged = 0;
    const bFlaggedList = [];

    for (const sc of scenarios) {
      totalScenarios += 1;
      const issues = auditScenario(fileName, sc);
      if (issues.length === 0) {
        cleanScenarios += 1;
        bClean += 1;
      } else {
        flaggedScenarios += 1;
        bFlagged += 1;
        const ruleSet = new Set();
        for (const iss of issues) {
          ruleTotals[iss.rule] = (ruleTotals[iss.rule] ?? 0) + 1;
          ruleSet.add(iss.rule);
        }
        bFlaggedList.push({
          code: sc.code,
          id: sc.id,
          title: sc.title,
          type: sc.type,
          era: sc.historical_reveal?.era_and_figure ?? '',
          issueCount: issues.length,
          rules: Array.from(ruleSet),
          issues,
        });
      }
    }

    batchReports.push({
      fileName,
      batchId: batch.batch_id,
      title: batch.title,
      total: scenarios.length,
      clean: bClean,
      flagged: bFlagged,
      flaggedList: bFlaggedList,
    });
  }

  // 生成 Markdown 质检报告
  const lines = [];
  lines.push('# 破局 POJU — 题库反水题自动质检报告（QUALITY_AUDIT_REPORT）');
  lines.push('');
  lines.push(`> 由 \`npm run audit\`（\`scripts/audit_quality.mjs\`）自动生成。`);
  lines.push('');
  lines.push('## 一、全局质检总览');
  lines.push('');
  lines.push(`- **当前总题数**：\`${totalScenarios}\``);
  lines.push(`- **完全零告警精品题数**：\`${cleanScenarios}\`（${totalScenarios ? ((cleanScenarios / totalScenarios) * 100).toFixed(1) : '0.0'}%）`);
  lines.push(`- **命中红线需清洗/剔除题数**：\`${flaggedScenarios}\`（${totalScenarios ? ((flaggedScenarios / totalScenarios) * 100).toFixed(1) : '0.0'}%）`);
  lines.push('');
  lines.push('### 各类红线命中条目统计');
  lines.push('');
  lines.push('| 红线类别 | 命中条数 | 说明 |');
  lines.push('| --- | :---: | --- |');
  lines.push(`| 征兆解法剧透词（\`spoiler_hint\`） | ${ruleTotals.spoiler_hint} | 征兆含“只要/就能/必须用/唯有/反过来”等解法暗示 |`);
  lines.push(`| 标题/征兆与选项重合（\`spoiler_overlap\`） | ${ruleTotals.spoiler_overlap} | 标题或征兆与任一选项出现 4+ 字核心词重合 |`);
  lines.push(`| 弱智/贬义选项词（\`strawman_option\`） | ${ruleTotals.strawman_option} | 选项含“以为/觉得/只顾/干脆/盲目/妄图”等剧透对错词 |`);
  lines.push(`| 爽文腔与感叹号（\`sensational\`） | ${ruleTotals.sensational} | 处境/征兆/选项含感叹号或浮夸网文词 |`);
  lines.push(`| 地名/朝代泄露（\`geo_dynasty\`） | ${ruleTotals.geo_dynasty} | 盲测字段泄露朝代名、年号或标志性地名 |`);
  lines.push(`| 选项字数超标（\`option_length\`） | ${ruleTotals.option_length} | 选项超出 8–42 字范围 |`);
  lines.push('');
  lines.push('## 二、分批次质检汇总');
  lines.push('');
  lines.push('| 批次文件 | 主题 | 总题数 | 零告警 | 命中红线 | 洁净率 |');
  lines.push('| --- | --- | :---: | :---: | :---: | :---: |');
  for (const b of batchReports) {
    const pct = b.total ? ((b.clean / b.total) * 100).toFixed(0) : '100';
    lines.push(`| \`${b.fileName}\` | ${b.title} | ${b.total} | ${b.clean} | ${b.flagged} | ${pct}% |`);
  }
  lines.push('');
  lines.push('## 三、命中红线题目明细');
  lines.push('');
  if (flaggedScenarios === 0) {
    lines.push('✅ 全库所有题目均为 0 红线告警！');
  } else {
    for (const b of batchReports) {
      if (b.flagged === 0) continue;
      lines.push(`### ${b.fileName}（${b.title}：${b.flagged} / ${b.total} 题命中）`);
      lines.push('');
      for (const sc of b.flaggedList) {
        lines.push(`- **${sc.code} 《${sc.title}》**（\`${sc.id}\` | ${sc.era} | ${sc.issueCount} 项告警：\`${sc.rules.join(', ')}\`）`);
        for (const iss of sc.issues.slice(0, 8)) {
          lines.push(`  - [${iss.rule}] \`${iss.location}\`: ${iss.detail}`);
        }
        if (sc.issues.length > 8) {
          lines.push(`  - ... 其余 ${sc.issues.length - 8} 项同类告警已折叠`);
        }
      }
      lines.push('');
    }
  }

  fs.writeFileSync(REPORT_PATH, `${lines.join('\n')}\n`, 'utf8');

  // 控制台输出摘要
  console.log(`\n📊 反水题自动质检完成 -> docs/QUALITY_AUDIT_REPORT.md`);
  console.log(`   总题数: ${totalScenarios} | 零告警: ${cleanScenarios} | 命中红线: ${flaggedScenarios}`);
  console.log(
    `   分类命中 -> 征兆剧透: ${ruleTotals.spoiler_hint} | 4字重合: ${ruleTotals.spoiler_overlap} | 弱智选项: ${ruleTotals.strawman_option} | 爽文/感叹号: ${ruleTotals.sensational} | 地名朝代: ${ruleTotals.geo_dynasty} | 字数: ${ruleTotals.option_length}\n`,
  );
  for (const b of batchReports) {
    const icon = b.flagged === 0 ? '✅' : '⚠️';
    console.log(`  ${icon} ${b.fileName.padEnd(14)} | 总计 ${String(b.total).padStart(2)} | 零告警 ${String(b.clean).padStart(2)} | 命中 ${String(b.flagged).padStart(2)} | ${b.title}`);
  }
  console.log('');

  if (flaggedScenarios > 0) {
    process.exit(1);
  }
}

main();
