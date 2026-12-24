import type { PackReport } from '../types/game';
import { GRADE_META, SCENARIO_TYPE_META, TRAIT_META } from './report';

const POSTER_WIDTH = 750;
const POSTER_HEIGHT = 1180;
const FONT_SERIF = '"Noto Serif SC", "Songti SC", "STSong", "SimSun", Georgia, serif';
const FONT_SANS = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif';

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6,
): number {
  const chars = Array.from(text);
  const lines: string[] = [];
  let line = '';

  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(line);
      line = '';
      continue;
    }
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  }

  lines.forEach((ln, idx) => {
    ctx.fillText(ln, x, y + idx * lineHeight);
  });

  return y + lines.length * lineHeight;
}

function drawCornerMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = 'rgba(140, 109, 70, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.lineTo(0, 0);
  ctx.lineTo(20, 0);
  ctx.moveTo(6, 13);
  ctx.lineTo(6, 6);
  ctx.lineTo(13, 6);
  ctx.stroke();
  ctx.restore();
}

/**
 * 原生 Canvas 绘制 750×1180 高清竖版宣纸风战报 PNG
 */
export function renderPosterDataUrl(report: PackReport): string {
  const canvas = document.createElement('canvas');
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('浏览器不支持 Canvas 2D 渲染');
  }

  // 1. 宣纸暖白底色与极淡肌理
  ctx.fillStyle = '#F6F2E9';
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  ctx.fillStyle = 'rgba(140, 109, 70, 0.035)';
  for (let y = 0; y < POSTER_HEIGHT; y += 22) {
    for (let x = 0; x < POSTER_WIDTH; x += 22) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // 2. 古铜金双线边框与回纹角饰
  ctx.strokeStyle = 'rgba(140, 109, 70, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, POSTER_WIDTH - 60, POSTER_HEIGHT - 60);
  ctx.strokeStyle = 'rgba(140, 109, 70, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, POSTER_WIDTH - 80, POSTER_HEIGHT - 80);

  drawCornerMark(ctx, 30, 30, 1, 1);
  drawCornerMark(ctx, POSTER_WIDTH - 30, 30, -1, 1);
  drawCornerMark(ctx, 30, POSTER_HEIGHT - 30, 1, -1);
  drawCornerMark(ctx, POSTER_WIDTH - 30, POSTER_HEIGHT - 30, -1, -1);

  const cardX = 68;
  const cardW = POSTER_WIDTH - 136;

  // 3. 顶部朱砂「破局」印章与卷名
  drawRoundRect(ctx, cardX, 72, 60, 60, 6);
  ctx.fillStyle = '#A62C2B';
  ctx.fill();
  ctx.strokeStyle = 'rgba(252, 249, 242, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#FCF9F2';
  ctx.font = `700 22px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('破局', cardX + 30, 103);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1C1917';
  ctx.font = `700 24px ${FONT_SERIF}`;
  ctx.fillText('破局 POJU · 推演战报', cardX + 78, 89);

  ctx.fillStyle = '#8C6D46';
  ctx.font = `400 17px ${FONT_SANS}`;
  ctx.fillText(report.packTitle, cardX + 78, 120);

  // 分割线
  ctx.strokeStyle = 'rgba(140, 109, 70, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX, 158);
  ctx.lineTo(cardX + cardW, 158);
  ctx.stroke();

  // 4. 称号主区
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8C6D46';
  ctx.font = `500 16px ${FONT_SANS}`;
  ctx.fillText('本卷推演称号', POSTER_WIDTH / 2, 206);

  ctx.fillStyle = '#1C1917';
  ctx.font = `700 62px ${FONT_SERIF}`;
  ctx.fillText(report.archetypeTitle, POSTER_WIDTH / 2, 278);

  // 朱砂小印章副标
  const pillW = 280;
  drawRoundRect(ctx, (POSTER_WIDTH - pillW) / 2, 320, pillW, 38, 19);
  ctx.fillStyle = 'rgba(166, 44, 43, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(166, 44, 43, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#A62C2B';
  ctx.font = `500 16px ${FONT_SANS}`;
  ctx.fillText(report.archetypeSummary, POSTER_WIDTH / 2, 340);

  // 四格战绩摘要
  const statItems = [
    { label: '险中破局', value: `${report.breakthroughCount}`, color: '#2A5B4C' },
    { label: '稳健守成', value: `${report.steadyCount}`, color: '#6E5535' },
    { label: '虽生犹亏', value: `${report.costlyCount}`, color: '#8C5B23' },
    { label: '史实契合', value: `${report.historicalHitCount}/${report.totalDecisionCount}`, color: '#A62C2B' },
  ];
  const statY = 390;
  const gap = 14;
  const boxW = (cardW - gap * 3) / 4;

  statItems.forEach((item, idx) => {
    const bx = cardX + idx * (boxW + gap);
    drawRoundRect(ctx, bx, statY, boxW, 84, 10);
    ctx.fillStyle = '#FCF9F2';
    ctx.fill();
    ctx.strokeStyle = 'rgba(140, 109, 70, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = item.color;
    ctx.font = `700 28px ${FONT_SERIF}`;
    ctx.fillText(item.value, bx + boxW / 2, statY + 34);

    ctx.fillStyle = '#575049';
    ctx.font = `400 14px ${FONT_SANS}`;
    ctx.fillText(item.label, bx + boxW / 2, statY + 64);
  });

  // 5. 三维倾向卡片
  const traitY = 504;
  drawRoundRect(ctx, cardX, traitY, cardW, 258, 12);
  ctx.fillStyle = '#FCF9F2';
  ctx.fill();
  ctx.strokeStyle = 'rgba(140, 109, 70, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1C1917';
  ctx.font = `700 18px ${FONT_SERIF}`;
  ctx.fillText('三维倾向', cardX + 26, traitY + 34);

  ctx.fillStyle = '#8C6D46';
  ctx.font = `400 13px ${FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText('满分 100 · 按整卷落子倾向统计', cardX + cardW - 26, traitY + 34);

  report.insights.forEach((ins, idx) => {
    const rowY = traitY + 80 + idx * 62;
    const meta = TRAIT_META[ins.key];

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1C1917';
    ctx.font = `600 18px ${FONT_SANS}`;
    ctx.fillText(ins.label, cardX + 26, rowY);

    ctx.fillStyle = '#6E655B';
    ctx.font = `400 14px ${FONT_SANS}`;
    ctx.fillText(ins.tagline, cardX + 114, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = meta.color;
    ctx.font = `700 22px ${FONT_SERIF}`;
    ctx.fillText(`${ins.score}`, cardX + cardW - 26, rowY);

    const trackX = cardX + 26;
    const trackY = rowY + 18;
    const trackW = cardW - 52;
    drawRoundRect(ctx, trackX, trackY, trackW, 10, 5);
    ctx.fillStyle = 'rgba(28, 25, 23, 0.08)';
    ctx.fill();

    drawRoundRect(ctx, trackX, trackY, Math.max(12, (trackW * ins.score) / 100), 10, 5);
    ctx.fillStyle = meta.color;
    ctx.fill();
  });

  // 6. 总评语卡片
  const commentY = 772;
  drawRoundRect(ctx, cardX, commentY, cardW, 140, 12);
  ctx.fillStyle = '#FCF9F2';
  ctx.fill();
  ctx.strokeStyle = 'rgba(140, 109, 70, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 左侧古铜金竖条
  ctx.fillStyle = '#8C6D46';
  ctx.fillRect(cardX, commentY + 18, 4, 104);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8C6D46';
  ctx.font = `600 15px ${FONT_SANS}`;
  ctx.fillText('复盘短评', cardX + 24, commentY + 28);

  ctx.fillStyle = '#1C1917';
  ctx.font = `400 16px ${FONT_SERIF}`;
  drawWrappedText(ctx, report.comment, cardX + 24, commentY + 56, cardW - 48, 25, 3);

  // 7. 本卷各局结果简表（支持最多 6 局 2 列 × 3 行紧凑网格）
  const listY = 934;
  ctx.fillStyle = '#8C6D46';
  ctx.font = `600 15px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(`本卷各局结果（${report.scenarioSummaries.length} 局）`, cardX + 4, listY + 10);

  const items = report.scenarioSummaries.slice(0, 6);
  const colGap = 12;
  const rowGap = 10;
  const cellW = (cardW - colGap) / 2;
  const cellH = 38;
  const gridStartY = listY + 28;

  items.forEach((sc, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ix = cardX + col * (cellW + colGap);
    const iy = gridStartY + row * (cellH + rowGap);
    const gMeta = GRADE_META[sc.finalGrade];

    drawRoundRect(ctx, ix, iy, cellW, cellH, 8);
    ctx.fillStyle = '#FCF9F2';
    ctx.fill();
    ctx.strokeStyle = 'rgba(140, 109, 70, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1C1917';
    ctx.font = `600 14px ${FONT_SERIF}`;
    ctx.fillText(`${sc.code} 《${sc.title}》`, ix + 12, iy + 20);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#6E655B';
    ctx.font = `400 11px ${FONT_SANS}`;
    ctx.fillText(SCENARIO_TYPE_META[sc.type], ix + cellW - 58, iy + 20);

    ctx.fillStyle = gMeta.color;
    ctx.font = `600 12px ${FONT_SANS}`;
    ctx.fillText(gMeta.shortLabel, ix + cellW - 12, iy + 20);
  });

  // 8. 底部落款
  ctx.strokeStyle = 'rgba(140, 109, 70, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX, 1114);
  ctx.lineTo(cardX + cardW, 1114);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#6E655B';
  ctx.font = `400 14px ${FONT_SANS}`;
  ctx.fillText('去剧透盲测 · 零提示落子 · 正史原典复盘', cardX, 1136);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#8C6D46';
  ctx.font = `600 15px ${FONT_SERIF}`;
  ctx.fillText(`破局 POJU · ${report.generatedAt}`, cardX + cardW, 1136);

  return canvas.toDataURL('image/png');
}

export function downloadPosterPng(report: PackReport): void {
  const dataUrl = renderPosterDataUrl(report);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `破局_${report.packId}_${report.archetypeTitle}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
