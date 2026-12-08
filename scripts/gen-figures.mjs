// 模式図SVGを生成するスクリプト（node scripts/gen-figures.mjs）。
// 生成物は public/demo-assets/figures/ にコミットする。
// すべて概念説明用の模式図であり、実寸・実解析・設計値を表さない。
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'demo-assets', 'figures');
mkdirSync(out, { recursive: true });

const C = {
  line: '#334155',
  sub: '#64748b',
  fill: '#e2e8f0',
  fill2: '#cbd5e1',
  scrap: '#f1f5f9',
  accent: '#2563eb',
  warn: '#b45309',
  text: '#1e293b',
};
const FONT = `font-family="'Noto Sans JP','Hiragino Sans','Yu Gothic',sans-serif"`;

const svg = (w, h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title>
<rect x="0" y="0" width="${w}" height="${h}" fill="#ffffff"/>
${body}
</svg>
`;
const t = (x, y, s, opt = {}) =>
  `<text x="${x}" y="${y}" font-size="${opt.size ?? 9}" fill="${opt.color ?? C.text}" text-anchor="${opt.anchor ?? 'start'}" ${FONT}${opt.weight ? ` font-weight="${opt.weight}"` : ''}>${s}</text>`;
const line = (x1, y1, x2, y2, opt = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${opt.color ?? C.line}" stroke-width="${opt.w ?? 1.2}"${opt.dash ? ` stroke-dasharray="${opt.dash}"` : ''} stroke-linecap="round"/>`;
const poly = (pts, opt = {}) =>
  `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${opt.color ?? C.line}" stroke-width="${opt.w ?? 4}" stroke-linejoin="round" stroke-linecap="round"${opt.dash ? ` stroke-dasharray="${opt.dash}"` : ''}/>`;
const rect = (x, y, w, h, opt = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${opt.fill ?? C.fill}" stroke="${opt.stroke ?? C.line}" stroke-width="${opt.w ?? 1.2}"${opt.dash ? ` stroke-dasharray="${opt.dash}"` : ''}${opt.rx ? ` rx="${opt.rx}"` : ''}/>`;
const circle = (cx, cy, r, opt = {}) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${opt.fill ?? '#ffffff'}" stroke="${opt.stroke ?? C.line}" stroke-width="${opt.w ?? 1.2}"/>`;
const arrowDefs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C.line}"/></marker></defs>`;
const arrow = (x1, y1, x2, y2, opt = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${opt.color ?? C.line}" stroke-width="${opt.w ?? 1.2}" marker-end="url(#ah)"${opt.dash ? ` stroke-dasharray="${opt.dash}"` : ''}/>`;
const hatch = `<defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="${C.sub}" stroke-width="1"/></pattern></defs>`;

const write = (name, content) => writeFileSync(join(out, `${name}.svg`), content);

// ---------- 工程図の共通部品（viewBox 240x180） ----------
const frame = (label) =>
  [
    t(10, 16, label, { weight: 'bold' }),
    t(80, 30, '平面（ストリップ上面）', { size: 8, color: C.sub, anchor: 'middle' }),
    t(200, 30, '側面', { size: 8, color: C.sub, anchor: 'middle' }),
    line(158, 36, 158, 172, { color: '#e2e8f0', w: 1 }),
  ].join('\n');

const carrier = (opt = {}) =>
  [
    rect(10, 140, 140, 28, { fill: C.fill2 }),
    circle(35, 154, 5),
    circle(125, 154, 5),
    opt.label === false ? '' : t(146, 177, 'キャリア', { size: 7, color: C.sub, anchor: 'end' }),
  ].join('\n');

const sideBase = (profile, opt = {}) =>
  [
    line(165, 150, 235, 150, { color: '#e2e8f0', w: 1, dash: '2 2' }),
    poly(profile, { w: 4, color: opt.color ?? C.line }),
  ].join('\n');

// ---------- 案件A ----------
const aOutline = (contactTop, opt = {}) => {
  // 基部 + 接触部（contactTop は平面図上で見える接触部上端）+ 連結部
  const parts = [];
  parts.push(rect(73, 126, 14, 14, { fill: opt.bridgeCut ? C.scrap : C.fill, dash: opt.bridgeCut ? '3 2' : undefined }));
  parts.push(rect(55, 86, 50, 40));
  if (contactTop < 86) {
    parts.push(
      rect(65, contactTop, 30, 86 - contactTop, { fill: contactTop > 40 ? 'url(#hatch)' : C.fill }),
    );
  }
  parts.push(line(52, 86, 108, 86, { dash: '4 3', color: C.accent, w: 1 }));
  return parts.join('\n');
};

write(
  'A-S01',
  svg(240, 180, 'A-S01 パイロット穴抜き', [
    frame('A-S01 パイロット穴抜き'),
    rect(10, 36, 140, 104, { fill: C.scrap, stroke: C.sub, dash: '3 2' }),
    carrier(),
    t(80, 92, '（素材・平板）', { size: 8, color: C.sub, anchor: 'middle' }),
    sideBase([[168, 150], [232, 150]]),
    t(200, 166, '平ら', { size: 8, color: C.sub, anchor: 'middle' }),
  ].join('\n')),
);

write(
  'A-S02',
  svg(240, 180, 'A-S02 外形抜き', [
    hatch,
    frame('A-S02 外形抜き'),
    rect(10, 36, 140, 104, { fill: '#ffffff', stroke: C.sub, dash: '3 2' }),
    carrier(),
    aOutline(40),
    t(112, 84, '曲げ線', { size: 7, color: C.accent }),
    sideBase([[168, 150], [232, 150]]),
    t(200, 166, '平ら', { size: 8, color: C.sub, anchor: 'middle' }),
  ].join('\n')),
);

write(
  'A-S03',
  svg(240, 180, 'A-S03 予備曲げ', [
    hatch,
    frame('A-S03 予備曲げ'),
    carrier(),
    aOutline(60),
    t(112, 84, '曲げ線', { size: 7, color: C.accent }),
    t(100, 58, '斜線：傾いた接触部', { size: 7, color: C.sub }),
    sideBase([[168, 150], [200, 150], [222, 128]]),
    t(200, 166, '中間角度（模式）', { size: 8, color: C.sub, anchor: 'middle' }),
  ].join('\n')),
);

write(
  'A-S04',
  svg(240, 180, 'A-S04 仕上げ曲げ', [
    hatch,
    frame('A-S04 仕上げ曲げ'),
    carrier(),
    aOutline(80),
    t(112, 84, '曲げ線', { size: 7, color: C.accent }),
    t(100, 74, '接触部は立ち上がり端面のみ見える', { size: 7, color: C.sub }),
    sideBase([[168, 150], [200, 150], [200, 118]]),
    t(200, 166, '最終角度（模式）', { size: 8, color: C.sub, anchor: 'middle' }),
  ].join('\n')),
);

write(
  'A-S05',
  svg(240, 180, 'A-S05 切離し', [
    hatch,
    arrowDefs,
    frame('A-S05 切離し'),
    carrier(),
    aOutline(80, { bridgeCut: true }),
    line(66, 133, 94, 133, { color: C.warn, w: 1.5, dash: '3 2' }),
    t(98, 136, '切離し位置', { size: 7, color: C.warn }),
    arrow(130, 108, 130, 70),
    t(134, 66, '分離', { size: 7, color: C.sub }),
    sideBase([[176, 140], [204, 140], [204, 108]]),
    line(165, 156, 196, 156, { w: 3, color: C.fill2 }),
    t(200, 168, '分離後（模式）', { size: 8, color: C.sub, anchor: 'middle' }),
  ].join('\n')),
);

write(
  'A-PRODUCT',
  svg(240, 160, '案件A 小型接触端子（L字状）の製品模式図', [
    t(10, 16, '案件A：小型接触端子（L字状）', { weight: 'bold' }),
    // 基部（斜投影）
    `<polygon points="60,120 160,120 190,100 90,100" fill="${C.fill}" stroke="${C.line}" stroke-width="1.2"/>`,
    `<polygon points="60,120 160,120 160,126 60,126" fill="${C.fill2}" stroke="${C.line}" stroke-width="1.2"/>`,
    // 接触部（立上げ）
    `<polygon points="100,112 140,112 140,40 100,40" fill="${C.fill}" stroke="${C.line}" stroke-width="1.2"/>`,
    `<polygon points="140,112 146,108 146,36 140,40" fill="${C.fill2}" stroke="${C.line}" stroke-width="1.2"/>`,
    `<polygon points="100,40 106,36 146,36 140,40" fill="${C.fill2}" stroke="${C.line}" stroke-width="1.2"/>`,
    line(96, 112, 150, 112, { color: C.accent, dash: '4 3', w: 1 }),
    t(150, 60, '接触部', { size: 8 }),
    t(194, 104, '基部', { size: 8 }),
    t(60, 142, '曲げ部（破線）', { size: 7, color: C.accent }),
    t(10, 154, '※模式図。実寸・形状の詳細を示さない', { size: 7, color: C.sub }),
  ].join('\n')),
);

// ---------- 案件B ----------
// 案件Bの曲げ順：先端側の曲げ線2を第1曲げ（ばね部形成）、キャリア側の曲げ線1を第2曲げ（保持部形成）
// 部位：基部 ─曲げ線1─ 保持部 ─曲げ線2─ ばね部（先端）
const bOutline = (mode, opt = {}) => {
  const parts = [];
  parts.push(rect(73, 126, 14, 14, { fill: opt.bridgeCut ? C.scrap : C.fill, dash: opt.bridgeCut ? '3 2' : undefined }));
  parts.push(rect(55, 100, 50, 26)); // 基部
  if (mode === 'flat') {
    parts.push(rect(60, 62, 40, 38)); // 保持部
    parts.push(rect(70, 36, 20, 26)); // ばね部（先端）
  } else if (mode === 'first') {
    parts.push(rect(60, 62, 40, 38)); // 保持部（平らのまま）
    parts.push(rect(70, 47, 20, 15, { fill: 'url(#hatch)' })); // ばね部：曲げ線2で曲げ下げ
  } else {
    parts.push(rect(60, 78, 40, 22, { fill: 'url(#hatch)' })); // 保持部：曲げ線1で立ち上げ
    parts.push(rect(70, 52, 20, 26)); // ばね部：基部と平行に戻る
  }
  parts.push(line(52, 100, 108, 100, { dash: '4 3', color: C.accent, w: 1 }));
  const l2 = mode === 'second' ? 78 : 62;
  parts.push(line(57, l2, 103, l2, { dash: '4 3', color: C.accent, w: 1 }));
  return parts.join('\n');
};

write(
  'B-S01',
  svg(240, 180, 'B-S01 パイロット穴・外形抜き', [
    hatch,
    frame('B-S01 パイロット穴・外形抜き'),
    rect(10, 36, 140, 104, { fill: '#ffffff', stroke: C.sub, dash: '3 2' }),
    carrier(),
    bOutline('flat'),
    t(110, 98, '曲げ線1', { size: 7, color: C.accent }),
    t(106, 60, '曲げ線2', { size: 7, color: C.accent }),
    t(166, 62, '曲げ順', { size: 8, color: C.text, weight: 'bold' }),
    t(166, 76, '① 曲げ線2（先端）', { size: 7, color: C.accent }),
    t(166, 89, '② 曲げ線1', { size: 7, color: C.accent }),
    sideBase([[168, 150], [232, 150]]),
    t(200, 166, '平ら', { size: 8, color: C.sub, anchor: 'middle' }),
  ].join('\n')),
);

write(
  'B-S02',
  svg(240, 180, 'B-S02 第1曲げ', [
    hatch,
    frame('B-S02 第1曲げ'),
    carrier(),
    bOutline('first'),
    t(106, 60, '曲げ線2', { size: 7, color: C.accent }),
    t(96, 46, '斜線：曲げたばね部（先端側）', { size: 7, color: C.sub }),
    sideBase([[168, 150], [192, 150], [214, 150], [224, 165]]),
    t(196, 140, '先端側から曲げ', { size: 7, color: C.sub, anchor: 'middle' }),
    t(200, 176, '第1曲げ後（模式）', { size: 8, color: C.sub, anchor: 'middle' }),
  ].join('\n')),
);

write(
  'B-S03',
  svg(240, 180, 'B-S03 第2曲げ', [
    hatch,
    frame('B-S03 第2曲げ'),
    carrier(),
    bOutline('second'),
    t(110, 98, '曲げ線1', { size: 7, color: C.accent }),
    t(106, 76, '曲げ線2', { size: 7, color: C.accent }),
    t(96, 48, '斜線：立ち上げた保持部', { size: 7, color: C.sub }),
    sideBase([[168, 150], [192, 150], [205, 132], [223, 132]]),
    t(200, 166, '段付き形状（模式）', { size: 8, color: C.sub, anchor: 'middle' }),
  ].join('\n')),
);

write(
  'B-S04',
  svg(240, 180, 'B-S04 切離し', [
    hatch,
    arrowDefs,
    frame('B-S04 切離し'),
    carrier(),
    bOutline('second', { bridgeCut: true }),
    line(66, 133, 94, 133, { color: C.warn, w: 1.5, dash: '3 2' }),
    t(98, 136, '切離し位置', { size: 7, color: C.warn }),
    arrow(130, 108, 130, 70),
    t(134, 66, '分離', { size: 7, color: C.sub }),
    sideBase([[176, 140], [196, 140], [209, 122], [227, 122]]),
    line(165, 156, 192, 156, { w: 3, color: C.fill2 }),
    t(200, 168, '分離後（模式）', { size: 8, color: C.sub, anchor: 'middle' }),
  ].join('\n')),
);

write(
  'B-PRODUCT',
  svg(240, 160, '案件B 保持用ばね端子（段付き）の製品模式図', [
    t(10, 16, '案件B：保持用ばね端子（段付き・側面）', { weight: 'bold' }),
    poly([[30, 124], [100, 124], [140, 66], [215, 66]], { w: 7 }),
    poly([[30, 124], [100, 124], [140, 66], [215, 66]], { w: 4, color: C.fill2 }),
    t(60, 140, '基部', { size: 8, anchor: 'middle' }),
    t(100, 140, '曲げ部1', { size: 7, color: C.accent, anchor: 'middle' }),
    t(140, 54, '曲げ部2', { size: 7, color: C.accent, anchor: 'middle' }),
    t(110, 92, '保持部', { size: 8, anchor: 'end' }),
    t(178, 58, 'ばね部', { size: 8, anchor: 'middle' }),
    circle(100, 124, 3, { fill: C.accent, stroke: C.accent }),
    circle(140, 66, 3, { fill: C.accent, stroke: C.accent }),
    t(10, 154, '曲げ順：曲げ部2（先端側）→ 曲げ部1（キャリア側）', { size: 7, color: C.sub }),
  ].join('\n')),
);

// ---------- 根拠資料の図（viewBox 320x200） ----------
write(
  'A-D01',
  svg(320, 200, '案件A 抜き端部と曲げ部の位置関係', [
    t(10, 16, '抜き端部（A-EDGE）と曲げ部（A-BEND）の位置関係（平面・拡大）', { weight: 'bold' }),
    rect(60, 120, 200, 56),
    rect(110, 30, 100, 90),
    line(50, 120, 270, 120, { color: C.accent, dash: '5 3', w: 1.2 }),
    t(272, 117, '曲げ線', { size: 8, color: C.accent }),
    line(110, 80, 110, 120, { color: C.warn, w: 3.5 }),
    line(210, 80, 210, 120, { color: C.warn, w: 3.5 }),
    t(216, 96, '抜き端部（外形抜きの端面）', { size: 8, color: C.warn }),
    t(160, 60, '接触部（後で立ち上げ）', { size: 8, anchor: 'middle' }),
    t(160, 156, '基部', { size: 8, anchor: 'middle' }),
    t(10, 194, '抜き端部の状態が曲げ時の割れに関係する可能性を事前に懸念（仮説）', { size: 8, color: C.sub }),
  ].join('\n')),
);

write(
  'A-D02',
  svg(320, 200, '案件A 一括曲げと予備＋仕上げ曲げの比較', [
    arrowDefs,
    t(10, 16, '一括曲げ（案1）と予備＋仕上げ曲げ（案2）の工程比較（側面）', { weight: 'bold' }),
    t(10, 44, '案1 一括曲げ', { weight: 'bold', size: 9 }),
    poly([[30, 80], [90, 80]]),
    arrow(100, 76, 140, 76),
    t(120, 68, '1工程', { size: 7, color: C.sub, anchor: 'middle' }),
    poly([[230, 80], [262, 80], [262, 40]]),
    t(10, 112, '──────────────────────────────', { size: 8, color: '#e2e8f0' }),
    t(10, 134, '案2 予備＋仕上げ曲げ', { weight: 'bold', size: 9 }),
    poly([[30, 172], [90, 172]]),
    arrow(100, 168, 130, 168),
    t(115, 160, '予備', { size: 7, color: C.sub, anchor: 'middle' }),
    poly([[140, 172], [172, 172], [192, 152]]),
    arrow(200, 168, 226, 168),
    t(213, 160, '仕上げ', { size: 7, color: C.sub, anchor: 'middle' }),
    poly([[230, 172], [262, 172], [262, 132]]),
    t(310, 44, '工程数：少', { size: 8, anchor: 'end', color: C.sub }),
    t(310, 134, '工程数：多', { size: 8, anchor: 'end', color: C.sub }),
  ].join('\n')),
);

write(
  'A-D04',
  svg(320, 200, '案件A 切離し時の支持と切離し後の姿勢変化（平面・概念）', [
    hatch,
    t(10, 16, '切離し時（左）と切離し後の姿勢変化（右）　平面', { weight: 'bold' }),
    // 左：切離し時（A-S05 と同じ平面図）
    t(80, 34, '切離し時', { size: 8, color: C.sub, anchor: 'middle' }),
    `<g transform="translate(0,20)">`,
    carrier({ label: false }),
    aOutline(80),
    line(66, 133, 94, 133, { color: C.warn, w: 1.5, dash: '3 2' }),
    circle(62, 118, 3.5, { fill: C.accent, stroke: C.accent }),
    circle(98, 118, 3.5, { fill: C.accent, stroke: C.accent }),
    `</g>`,
    t(10, 48, '●：支持（概念。具体的な方法は未記録）', { size: 7, color: C.accent }),
    t(118, 156, '切離し位置', { size: 7, color: C.warn }),
    // 右：切離し後
    line(160, 30, 160, 190, { color: '#e2e8f0', w: 1 }),
    t(240, 34, '切離し後（想定記録）', { size: 8, color: C.sub, anchor: 'middle' }),
    `<g transform="translate(160,20)">`,
    rect(10, 140, 140, 28, { fill: C.fill2 }),
    circle(35, 154, 5),
    circle(125, 154, 5),
    rect(73, 134, 14, 6, { fill: C.fill }),
    // 本来の姿勢（薄い実線）
    `<g opacity="0.45">${rect(55, 80, 50, 40)}${rect(65, 74, 30, 6)}</g>`,
    // 姿勢変化（破線・回転は模式）
    `<g transform="rotate(12 80 100)">${rect(55, 80, 50, 40, { fill: 'none', stroke: C.warn, dash: '4 3', w: 1.6 })}${rect(65, 74, 30, 6, { fill: 'none', stroke: C.warn, dash: '4 3', w: 1.6 })}</g>`,
    `</g>`,
    t(170, 62, '薄い図形：本来の姿勢', { size: 7, color: C.sub }),
    t(170, 74, '破線：姿勢変化（向き・量は記録なし）', { size: 7, color: C.warn }),
    t(170, 196, '対策後の測定記録なし', { size: 7, color: C.sub }),
  ].join('\n')),
);

write(
  'B-D01',
  svg(320, 200, '案件B ばね部の角度ずれ（概念）', [
    t(10, 16, '第1曲げ後のばね部角度のずれ（側面・概念図・測定値ではない）', { weight: 'bold' }),
    poly([[30, 70], [70, 70], [150, 70], [210, 160]], { w: 5 }),
    poly([[150, 70], [236, 140]], { w: 3, dash: '5 3', color: C.warn }),
    `<path d="M 186 124 A 64 64 0 0 0 200 113" fill="none" stroke="${C.warn}" stroke-width="1.2"/>`,
    t(90, 60, '保持部（第1曲げ時は平ら）', { size: 8, anchor: 'middle' }),
    t(142, 90, '曲げ線2', { size: 7, color: C.accent, anchor: 'end' }),
    t(214, 176, '狙いの角度（実線）', { size: 8, anchor: 'middle' }),
    t(242, 136, '第1曲げ後（破線）', { size: 8, color: C.warn }),
    t(206, 108, '角度ずれ', { size: 8, color: C.warn }),
    t(10, 194, 'スプリングバックは原因仮説（原因確定ではない）', { size: 8, color: C.sub }),
  ].join('\n')),
);

write(
  'B-D02',
  svg(320, 200, '案件B 第2曲げ時の支持位置の比較（概念）', [
    t(10, 16, '第2曲げ時の支持位置：従来支持（左）／支持位置変更（右）　判断保留', { weight: 'bold' }),
    // 左
    t(80, 40, '案2 従来支持', { size: 9, anchor: 'middle', weight: 'bold' }),
    poly([[20, 150], [60, 150], [84, 110], [130, 110]], { w: 5 }),
    `<polygon points="40,154 34,166 46,166" fill="${C.accent}"/>`,
    t(40, 180, '支持', { size: 7, color: C.accent, anchor: 'middle' }),
    t(106, 102, 'ばね部（第1曲げ済み）', { size: 7, color: C.sub, anchor: 'middle' }),
    // 右
    line(160, 30, 160, 185, { color: '#e2e8f0', w: 1 }),
    t(240, 40, '案1 支持位置変更', { size: 9, anchor: 'middle', weight: 'bold' }),
    poly([[180, 150], [220, 150], [244, 110], [290, 110]], { w: 5 }),
    `<polygon points="270,114 264,126 276,126" fill="${C.accent}"/>`,
    t(270, 140, '支持（変更位置）', { size: 7, color: C.accent, anchor: 'middle' }),
    t(10, 194, '支持位置は概念的な表示。一部CAE評価のみ、実際の干渉・試作は未確認。', { size: 8, color: C.sub }),
  ].join('\n')),
);

// ---------- 教材図（viewBox 320x200） ----------
write(
  'K01',
  svg(320, 200, 'スプリングバック：負荷時と除荷後の曲げ形状', [
    t(10, 16, 'スプリングバック：負荷時（実線）と除荷後（破線）', { weight: 'bold' }),
    poly([[40, 160], [160, 160], [160, 50]], { w: 5 }),
    poly([[160, 160], [196, 54]], { w: 3, dash: '6 4', color: C.warn }),
    `<path d="M 160 100 A 60 60 0 0 1 180 103" fill="none" stroke="${C.warn}" stroke-width="1.2"/>`,
    t(124, 44, '負荷時', { size: 9 }),
    t(200, 50, '除荷後（弾性回復で開く）', { size: 9, color: C.warn }),
    t(10, 194, '着目因子：材料特性・板厚・曲げ形状（架空教材の概略）', { size: 8, color: C.sub }),
  ].join('\n')),
);

write(
  'K02',
  svg(320, 200, '曲げ割れ：曲げ部の引張側と抜き端面', [
    arrowDefs,
    t(10, 16, '曲げ割れ：曲げ外側の引張と端面の位置', { weight: 'bold' }),
    `<path d="M 40 150 L 140 150 A 40 40 0 0 0 180 110 L 180 40" fill="none" stroke="${C.line}" stroke-width="14" stroke-linejoin="round"/>`,
    `<path d="M 40 150 L 140 150 A 40 40 0 0 0 180 110 L 180 40" fill="none" stroke="${C.fill}" stroke-width="11" stroke-linejoin="round"/>`,
    arrow(188, 150, 214, 168, { color: C.warn }),
    arrow(172, 160, 196, 184, { color: C.warn }),
    t(218, 168, '外側：引張', { size: 8, color: C.warn }),
    t(110, 132, '内側：圧縮', { size: 8, color: C.sub }),
    `<path d="M 176 152 l 4 -4 l 2 5 l 4 -4" fill="none" stroke="${C.warn}" stroke-width="1.5"/>`,
    t(196, 120, '曲げ外側の抜き端面の位置', { size: 8 }),
    t(196, 132, '（端面状態が関係し得る）', { size: 8, color: C.sub }),
    t(10, 194, '割れには引張変形・材料・形状・端面状態が関係し得る（架空教材の概略）', { size: 8, color: C.sub }),
  ].join('\n')),
);

write(
  'K03',
  svg(320, 200, '打抜きクリアランス：パンチ・ダイと工具間隙', [
    arrowDefs,
    t(10, 16, '打抜きクリアランス：パンチとダイの工具間隙', { weight: 'bold' }),
    rect(100, 30, 80, 70, { fill: C.fill2 }),
    t(140, 64, 'パンチ', { size: 9, anchor: 'middle' }),
    rect(30, 110, 260, 10, { fill: C.fill }),
    t(300, 118, '板材', { size: 8, anchor: 'end' }),
    rect(30, 122, 66, 50, { fill: C.fill2 }),
    rect(184, 122, 106, 50, { fill: C.fill2 }),
    t(60, 152, 'ダイ', { size: 9, anchor: 'middle' }),
    t(236, 152, 'ダイ', { size: 9, anchor: 'middle' }),
    line(96, 100, 96, 182, { color: C.accent, dash: '2 2', w: 1 }),
    line(100, 100, 100, 182, { color: C.accent, dash: '2 2', w: 1 }),
    t(104, 186, '工具間隙（クリアランス）', { size: 8, color: C.accent }),
  ].join('\n')),
);

write(
  'K04',
  svg(320, 200, 'バリ・端面状態と後加工部位の位置関係', [
    t(10, 16, 'バリ・端面：バリの向きと後加工部位の位置関係', { weight: 'bold' }),
    rect(40, 90, 200, 14, { fill: C.fill }),
    `<polygon points="240,104 246,104 246,112 240,104" fill="${C.warn}" stroke="${C.warn}"/>`,
    t(250, 116, 'バリ側', { size: 8, color: C.warn }),
    line(240, 80, 240, 120, { color: C.line, w: 1 }),
    t(244, 80, '抜き端面', { size: 8 }),
    line(200, 70, 200, 130, { color: C.accent, dash: '4 3', w: 1.2 }),
    t(196, 66, '後で曲げる位置', { size: 8, color: C.accent, anchor: 'end' }),
    t(40, 150, 'バリの向き・端面と、後工程で加工する部位の位置関係を確認する', { size: 8 }),
    t(10, 194, '個別案件でのバリの実測・影響は案件の記録で確認（架空教材の概略）', { size: 8, color: C.sub }),
  ].join('\n')),
);

write(
  'K05',
  svg(320, 200, 'キャリア保持・支持と切離し後の状態', [
    arrowDefs,
    t(10, 16, 'キャリア保持・支持：保持時（上）と切離し後（下）', { weight: 'bold' }),
    rect(30, 80, 260, 16, { fill: C.fill2 }),
    t(36, 76, 'キャリア', { size: 8, color: C.sub }),
    ...[70, 150, 230].map((x) => rect(x - 6, 56, 12, 24, { fill: C.fill })),
    ...[70, 150, 230].map((x) => `<polygon points="${x},98 ${x - 5},108 ${x + 5},108" fill="${C.accent}"/>`),
    t(250, 112, '支持（概念）', { size: 8, color: C.accent }),
    arrow(150, 120, 150, 140),
    rect(30, 170, 260, 10, { fill: C.scrap, dash: '3 2', stroke: C.sub }),
    `<rect x="144" y="146" width="12" height="24" fill="${C.fill}" stroke="${C.warn}" stroke-dasharray="3 2" transform="rotate(14 150 158)"/>`,
    t(166, 156, '拘束がなくなり姿勢が変わり得る', { size: 8, color: C.warn }),
    t(10, 194, '保持や支持の状態は拘束と変形に関係し得る（架空教材の概略）', { size: 8, color: C.sub }),
  ].join('\n')),
);

write(
  'K06',
  svg(320, 200, '工程分割：一括曲げと予備＋仕上げ曲げ', [
    arrowDefs,
    t(10, 16, '工程分割：一括曲げ（上）と予備＋仕上げ曲げ（下）', { weight: 'bold' }),
    poly([[30, 70], [80, 70]]),
    arrow(92, 66, 200, 66),
    t(146, 58, '1工程で最終形状', { size: 8, color: C.sub, anchor: 'middle' }),
    poly([[220, 70], [262, 70], [262, 30]]),
    poly([[30, 160], [80, 160]]),
    arrow(92, 156, 122, 156),
    poly([[132, 160], [160, 160], [180, 140]]),
    t(156, 176, '中間形状', { size: 8, color: C.sub, anchor: 'middle' }),
    arrow(192, 156, 214, 156),
    poly([[220, 160], [262, 160], [262, 120]]),
    t(10, 194, '変形配分・中間形状・工程数のトレードオフ。分割を常に推奨しない（架空教材）', { size: 8, color: C.sub }),
  ].join('\n')),
);

console.log('figures written to', out);

// ---------- 目標形状図（代表寸法入り・架空。360x220、1 mm = 40 px） ----------
const dimDefs = `<defs><marker id="dm" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="${C.sub}"/></marker></defs>`;
const dim = (x1, y1, x2, y2, label, tx, ty, anchor = 'middle') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.sub}" stroke-width="0.9" marker-start="url(#dm)" marker-end="url(#dm)"/>` +
  t(tx, ty, label, { size: 10, color: C.text, anchor, weight: 'bold' });
const ext = (x1, y1, x2, y2) => line(x1, y1, x2, y2, { color: '#94a3b8', w: 0.7 });

write(
  'A-TARGET',
  svg(360, 220, '案件A 目標形状（代表寸法・架空）', [
    dimDefs,
    t(10, 16, '案件A 目標形状（代表寸法・架空）', { weight: 'bold' }),
    t(96, 40, '側面図', { size: 9, color: C.sub, anchor: 'middle' }),
    t(272, 40, '正面図（接触部の面）', { size: 9, color: C.sub, anchor: 'middle' }),
    line(190, 30, 190, 212, { color: '#e2e8f0', w: 1 }),
    // 側面図：L字
    poly([[70, 78], [70, 170], [150, 170]], { w: 8 }),
    `<path d="M70 130 A40 40 0 0 1 110 170" fill="none" stroke="${C.accent}" stroke-width="0.9" stroke-dasharray="3 2"/>`,
    t(78, 156, '90°', { size: 10, color: C.accent, weight: 'bold' }),
    t(16, 160, '内R 0.2', { size: 7.5, color: C.sub }),
    line(46, 158, 66, 166, { color: '#94a3b8', w: 0.7 }),
    t(80, 92, '板厚 0.2', { size: 7.5, color: C.sub }),
    t(80, 110, '接触部', { size: 8.5 }),
    t(124, 162, '基部', { size: 8.5 }),
    ext(66, 176, 66, 200), ext(150, 176, 150, 200),
    dim(66, 196, 150, 196, '2.0', 108, 191),
    ext(74, 74, 174, 74), ext(154, 174, 174, 174),
    dim(168, 74, 168, 174, '2.3', 174, 128, 'start'),
    // 正面図：接触部の面と基部の端面
    rect(240, 78, 60, 92, { fill: C.fill }),
    rect(220, 170, 100, 8, { fill: C.fill2 }),
    line(240, 146, 240, 170, { color: C.warn, w: 3 }),
    line(300, 146, 300, 170, { color: C.warn, w: 3 }),
    line(234, 170, 306, 170, { color: C.accent, w: 1, dash: '4 3' }),
    t(324, 167, '曲げ線', { size: 7.5, color: C.accent }),
    ext(240, 76, 240, 56), ext(300, 76, 300, 56),
    dim(240, 60, 300, 60, '1.5', 270, 55),
    ext(220, 180, 220, 200), ext(320, 180, 320, 200),
    dim(220, 196, 320, 196, '2.5', 270, 191),
    t(10, 214, '寸法単位 mm。代表寸法のみ（公差の具体値は記録なし）', { size: 7.5, color: C.sub }),
  ].join('\n')),
);

write(
  'B-TARGET',
  svg(360, 220, '案件B 目標形状（代表寸法・架空）', [
    dimDefs,
    t(10, 16, '案件B 目標形状（代表寸法・架空）', { weight: 'bold' }),
    t(180, 40, '側面図', { size: 9, color: C.sub, anchor: 'middle' }),
    poly([[40, 170], [160, 170], [208, 122], [288, 122]], { w: 10 }),
    circle(160, 170, 2.5, { fill: C.accent, stroke: C.accent }),
    circle(208, 122, 2.5, { fill: C.accent, stroke: C.accent }),
    t(152, 160, '曲げ線1', { size: 7.5, color: C.accent, anchor: 'end' }),
    t(202, 112, '曲げ線2', { size: 7.5, color: C.accent, anchor: 'end' }),
    `<path d="M194 170 A34 34 0 0 0 184 146" fill="none" stroke="${C.accent}" stroke-width="0.9" stroke-dasharray="3 2"/>`,
    t(198, 162, '45°', { size: 10, color: C.accent, weight: 'bold' }),
    t(80, 162, '基部', { size: 8.5 }),
    ext(40, 177, 40, 202), ext(160, 177, 160, 202),
    dim(40, 198, 160, 198, '3.0', 100, 193),
    ext(208, 115, 208, 88), ext(288, 115, 288, 88),
    dim(208, 92, 288, 92, '2.0', 248, 87),
    ext(166, 175, 318, 175), ext(294, 127, 318, 127),
    dim(312, 127, 312, 175, '1.2', 318, 155, 'start'),
    t(40, 64, '幅 1.0（全長で一定）・板厚 0.3', { size: 8.5, color: C.sub }),
    t(10, 214, '寸法単位 mm。曲げ順：曲げ線2（先端側）→ 曲げ線1。代表寸法のみ（公差の具体値は記録なし）', { size: 7.5, color: C.sub }),
  ].join('\n')),
);

// ---------- 全体像：ストリップレイアウト・金型レイアウト（viewBox 780 幅、架空・模式） ----------
// 工程の中心 x は両図で共通にし、アプリ側で工程の強調表示を重ねる（src/data/fixtures/layouts.ts と一致させる）。
const LS = 0.9; // 工程模式図の部品を縮小して並べる倍率
const placePart = (cx, y0, body) => `<g transform="translate(${cx - 80 * LS},${y0 - 36 * LS}) scale(${LS})">${body}</g>`;

const stripLayout = ({ id, title, pitch, stations, partFor, profileFor, note }) => {
  const W = 780;
  const top = 64; // ストリップ上端
  const carY = top + (140 - 36) * LS; // キャリア上端
  const carH = 28 * LS;
  const x0 = 40, x1 = 760;
  const first = stations[0].cx, cut = stations.find((s) => s.blank)?.cx ?? first;
  const body = [
    hatch,
    arrowDefs,
    dimDefs,
    t(20, 22, title, { weight: 'bold', size: 12 }),
    t(20, 40, '平面（ストリップ上面）', { size: 9, color: C.sub }),
    // 工程の区切りと名称
    ...stations.map((s, i) => [
      i > 0 ? line(s.cx - pitch / 2, 46, s.cx - pitch / 2, 302, { color: '#e2e8f0', w: 1, dash: '2 3' }) : '',
      t(s.cx, 58, `工程${i + 1} ${s.name}`, { size: 9.5, anchor: 'middle', weight: 'bold' }),
    ].join('')),
    // 外形抜きまでは素材が残る
    rect(x0, top, cut - pitch / 2 - x0, carY - top, { fill: C.fill, stroke: 'none' }),
    line(x0, top, cut - pitch / 2, top),
    line(cut - pitch / 2, top, x1, top, { color: '#cbd5e1', w: 1, dash: '4 3' }),
    // キャリアとパイロット穴
    rect(x0, carY, x1 - x0, carH, { fill: C.fill2 }),
    ...stations.map((s) => circle(s.cx - pitch / 2 + 14, carY + carH / 2, 4.5)),
    circle(x1 - 6, carY + carH / 2, 4.5),
    t(x0 + 2, carY + carH + 11, 'キャリア（パイロット穴で送り位置を決める）', { size: 8, color: C.sub }),
    // 各工程の製品形状
    ...stations.map((s, i) => partFor(i, s.cx, top)),
    // 送り方向・ピッチ
    arrow(x0, 214, x0 + 60, 214, { w: 1.5 }),
    t(x0 + 66, 217, '送り方向', { size: 8.5 }),
    dim(stations[2].cx, 206, stations[3].cx, 206, 'ピッチ（寸法の記録なし）', (stations[2].cx + stations[3].cx) / 2, 200),
    // 側面
    t(20, 240, '側面（各工程での形状）', { size: 9, color: C.sub }),
    line(x0, 280, x1, 280, { color: C.fill2, w: 3 }),
    ...stations.map((s, i) => profileFor(i, s.cx, 280)),
    t(20, 318, note, { size: 8, color: C.sub }),
  ].join('\n');
  write(id, svg(W, 326, title, body));
};

const dieLayout = ({ id, title, pitch, stations, note }) => {
  const W = 780;
  const plates = { ux0: 20, ux1: 760 };
  const body = [
    arrowDefs,
    t(20, 22, title, { weight: 'bold', size: 12 }),
    // ---- 平面（下型） ----
    t(20, 40, '平面（下型を上から見る）', { size: 9, color: C.sub }),
    rect(plates.ux0, 48, plates.ux1 - plates.ux0, 140, { fill: '#ffffff' }),
    ...[[34, 62], [746, 62], [34, 174], [746, 174]].map(([x, y]) => circle(x, y, 11, { fill: C.fill2 })),
    t(34, 94, 'ガイド', { size: 7, color: C.sub, anchor: 'middle' }),
    t(34, 103, 'ポスト', { size: 7, color: C.sub, anchor: 'middle' }),
    rect(56, 76, 668, 5, { fill: C.fill2 }),
    rect(56, 155, 668, 5, { fill: C.fill2 }),
    t(724, 72, 'ストックガイド', { size: 7, color: C.sub, anchor: 'end' }),
    line(56, 118, 724, 118, { color: '#94a3b8', w: 1, dash: '6 4' }),
    ...stations.map((s, i) => [
      rect(s.cx - pitch / 2 + 18, 86, pitch - 36, 64, { fill: C.fill, rx: 2 }),
      t(s.cx + 6, 110, s.die, { size: 8.5, anchor: 'middle' }),
      t(s.cx + 6, 124, `工程${i + 1}`, { size: 8, anchor: 'middle', color: C.sub }),
      s.pilot ? circle(s.cx - pitch / 2 + 14, 140, 4, { fill: '#ffffff', stroke: C.accent }) : '',
    ].join('')),
    t(80, 182, '○ 青：パイロット（送り位置の位置決め）', { size: 7.5, color: C.accent }),
    arrow(560, 180, 620, 180, { w: 1.5 }),
    t(626, 183, '送り方向', { size: 8 }),
    // ---- 断面（正面） ----
    t(20, 212, '断面（正面・型が閉じた状態）', { size: 9, color: C.sub }),
    rect(plates.ux0, 220, 740, 18, { fill: C.fill2 }),
    t(36, 233, '上型ホルダ', { size: 8 }),
    rect(plates.ux0, 238, 740, 16, { fill: C.fill }),
    t(36, 250, 'パンチプレート', { size: 8 }),
    rect(plates.ux0, 266, 740, 14, { fill: C.fill }),
    t(36, 277, 'ストリッパ', { size: 8 }),
    rect(plates.ux0, 281, 740, 3, { fill: C.line, stroke: 'none' }),
    t(36, 293, '材料（ストリップ）', { size: 7.5, color: C.sub }),
    rect(plates.ux0, 296, 740, 20, { fill: C.fill }),
    t(36, 310, 'ダイプレート', { size: 8 }),
    rect(plates.ux0, 316, 740, 18, { fill: C.fill2 }),
    t(36, 329, '下型ホルダ', { size: 8 }),
    rect(22, 220, 8, 114, { fill: '#ffffff', stroke: C.sub }),
    rect(750, 220, 8, 114, { fill: '#ffffff', stroke: C.sub }),
    ...stations.map((s) => {
      const parts = [];
      if (s.pilot) parts.push(rect(s.cx - pitch / 2 + 12, 254, 4, 30, { fill: '#ffffff', stroke: C.accent }));
      if (s.punch === 'pierce') {
        parts.push(rect(s.cx - 4, 254, 8, 27, { fill: C.fill2 }));
        parts.push(rect(s.cx - 4, 296, 8, 20, { fill: '#ffffff', stroke: C.sub }));
      } else if (s.punch === 'blank') {
        parts.push(rect(s.cx - 24, 254, 48, 27, { fill: C.fill2 }));
        parts.push(rect(s.cx - 24, 296, 48, 20, { fill: '#ffffff', stroke: C.sub }));
        if (s.withPierce) parts.push(rect(s.cx - pitch / 2 + 26, 254, 7, 27, { fill: C.fill2 }));
      } else if (s.punch === 'prebend') {
        parts.push(`<polygon points="${s.cx - 14},254 ${s.cx + 14},254 ${s.cx + 14},272 ${s.cx},281 ${s.cx - 14},281" fill="${C.fill2}" stroke="${C.line}" stroke-width="1.2"/>`);
        parts.push(`<polygon points="${s.cx},296 ${s.cx + 22},296 ${s.cx + 22},316 ${s.cx},316" fill="${C.fill}" stroke="${C.accent}" stroke-width="1.2"/>`);
      } else if (s.punch === 'bend') {
        parts.push(rect(s.cx - 6, 254, 14, 27, { fill: C.fill2 }));
        parts.push(rect(s.cx + 8, 296, 18, 20, { fill: C.fill, stroke: C.accent }));
      } else if (s.punch === 'cut') {
        parts.push(rect(s.cx - 16, 254, 32, 27, { fill: C.fill2 }));
        parts.push(rect(s.cx - 16, 296, 32, 20, { fill: '#ffffff', stroke: C.sub }));
        parts.push(arrow(s.cx, 336, s.cx, 354, { color: C.warn }));
        parts.push(t(s.cx + 6, 352, '製品の排出', { size: 7.5, color: C.warn }));
      }
      return parts.join('');
    }),
    t(20, 372, note, { size: 8, color: C.sub }),
  ].join('\n');
  write(id, svg(W, 380, title, body));
};

const flatP = (cx, y) => poly([[cx - 32, y - 4], [cx + 24, y - 4]], { w: 3.5 });
const NOTE = '※架空・模式図。実寸・実際の金型構造を示さない。工程の並びは工程マップと同じ。外形抜き以降、製品部とキャリア以外の素材は除去される。';

const A_ST = [
  { cx: 130, name: 'パイロット穴抜き', die: '穴抜きダイ', punch: 'pierce' },
  { cx: 270, name: '外形抜き', die: '外形抜きダイ', punch: 'blank', blank: true, pilot: true },
  { cx: 410, name: '予備曲げ', die: '予備曲げダイ', punch: 'prebend', pilot: true },
  { cx: 550, name: '仕上げ曲げ', die: '仕上げ曲げダイ', punch: 'bend', pilot: true },
  { cx: 690, name: '切離し', die: '切離しダイ', punch: 'cut', pilot: true },
];
stripLayout({
  id: 'A-STRIP', title: '案件A ストリップレイアウト（架空・模式）', pitch: 140, stations: A_ST, note: NOTE,
  partFor: (i, cx, top) => {
    if (i === 0) return t(cx, top + 50, '（素材のまま）', { size: 8, color: C.sub, anchor: 'middle' });
    const contact = [40, 40, 60, 80, 80][i];
    const p = placePart(cx, top, aOutline(contact, { bridgeCut: i === 4 }));
    return i === 4
      ? `<g opacity="0.45">${p}</g>` + arrow(cx + 34, top + 70, cx + 34, top + 34, { color: C.warn }) + (cx + 95 < 780 ? t(cx + 40, top + 40, '製品として分離', { size: 7.5, color: C.warn }) : t(cx + 30, top + 24, '製品として分離', { size: 7.5, color: C.warn, anchor: 'end' }))
      : p;
  },
  profileFor: (i, cx, y) => {
    if (i <= 1) return flatP(cx, y) + t(cx, y + 16, '平ら', { size: 8, color: C.sub, anchor: 'middle' });
    if (i === 2) return poly([[cx - 32, y - 4], [cx + 2, y - 4], [cx + 22, y - 26]], { w: 3.5 }) + t(cx, y + 16, '中間角度', { size: 8, color: C.sub, anchor: 'middle' });
    if (i === 3) return poly([[cx - 32, y - 4], [cx + 2, y - 4], [cx + 2, y - 34]], { w: 3.5 }) + t(cx, y + 16, '最終角度', { size: 8, color: C.sub, anchor: 'middle' });
    return poly([[cx - 22, y - 16], [cx + 12, y - 16], [cx + 12, y - 46]], { w: 3.5, color: '#94a3b8' }) + t(cx, y + 16, '分離', { size: 8, color: C.sub, anchor: 'middle' });
  },
});
dieLayout({ id: 'A-DIE', title: '案件A 金型レイアウト（架空・模式）', pitch: 140, stations: A_ST, note: NOTE });

const B_ST = [
  { cx: 165, name: 'パイロット穴・外形抜き', die: '抜きダイ', punch: 'blank', withPierce: true, blank: true },
  { cx: 330, name: '第1曲げ', die: '第1曲げダイ', punch: 'prebend', pilot: true },
  { cx: 495, name: '第2曲げ', die: '第2曲げダイ', punch: 'bend', pilot: true },
  { cx: 660, name: '切離し', die: '切離しダイ', punch: 'cut', pilot: true },
];
stripLayout({
  id: 'B-STRIP', title: '案件B ストリップレイアウト（架空・模式）', pitch: 165, stations: B_ST, note: NOTE,
  partFor: (i, cx, top) => {
    const mode = ['flat', 'first', 'second', 'second'][i];
    const p = placePart(cx, top, bOutline(mode, { bridgeCut: i === 3 }));
    return i === 3
      ? `<g opacity="0.45">${p}</g>` + arrow(cx + 34, top + 70, cx + 34, top + 34, { color: C.warn }) + (cx + 95 < 780 ? t(cx + 40, top + 40, '製品として分離', { size: 7.5, color: C.warn }) : t(cx + 30, top + 24, '製品として分離', { size: 7.5, color: C.warn, anchor: 'end' }))
      : p;
  },
  profileFor: (i, cx, y) => {
    if (i === 0) return flatP(cx, y) + t(cx, y + 16, '平ら', { size: 8, color: C.sub, anchor: 'middle' });
    if (i === 1) return poly([[cx - 32, y - 4], [cx + 6, y - 4], [cx + 18, y - 4], [cx + 28, y + 8]], { w: 3.5 }) + t(cx, y + 20, 'ばね部を曲げ', { size: 8, color: C.sub, anchor: 'middle' });
    if (i === 2) return poly([[cx - 32, y - 4], [cx - 6, y - 4], [cx + 8, y - 24], [cx + 30, y - 24]], { w: 3.5 }) + t(cx, y + 16, '段付き形状', { size: 8, color: C.sub, anchor: 'middle' });
    return poly([[cx - 22, y - 16], [cx - 2, y - 16], [cx + 12, y - 36], [cx + 34, y - 36]], { w: 3.5, color: '#94a3b8' }) + t(cx, y + 16, '分離', { size: 8, color: C.sub, anchor: 'middle' });
  },
});
dieLayout({ id: 'B-DIE', title: '案件B 金型レイアウト（架空・模式）', pitch: 165, stations: B_ST, note: NOTE });
