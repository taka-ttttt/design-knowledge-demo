// 架空の根拠資料・模擬教材HTMLを生成するスクリプト（node scripts/gen-evidence.mjs）。
// 生成物は public/demo-assets/evidence/ にコミットする。
// 本文はすべて架空のデモ用記述であり、技術的な妥当性や実測を示すものではない（仕様書 7.10）。
// 節IDは src/data/fixtures/evidence.ts と一致させる（テストで検証）。
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'demo-assets', 'evidence');
mkdirSync(out, { recursive: true });

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fig = (id, caption) =>
  `<figure><img src="../figures/${id}.svg" alt="${esc(caption)}"><figcaption>${esc(caption)}（模式図・実寸ではない）</figcaption></figure>`;
const ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const table = (head, rows) =>
  `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;
const nr = '<span class="nr">未記録</span>';
const nv = '<span class="nr">未確認</span>';

const projectDoc = ({ id, title, kind, project, stage, note, sections }) => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${id} ${esc(title)}（架空資料）</title>
<link rel="stylesheet" href="doc.css">
</head>
<body class="doc">
<div class="banner" role="note">架空のデモ資料です。実在の設計・実測・実解析の記録ではありません。</div>
<header>
<p class="docmeta"><span class="docid">${id}</span> ・ ${kind} ・ 版 demo-1 ・ 作成時点 未記録</p>
<h1>${esc(title)}</h1>
<table class="meta"><tbody>
<tr><th>案件</th><td>${project}</td></tr>
<tr><th>評価段階（暫定）</th><td>${stage}</td></tr>
<tr><th>資料の位置づけ</th><td>${note}</td></tr>
</tbody></table>
</header>
${sections
  .map(
    (s) => `<section id="${s.id}" aria-labelledby="h-${s.id}">
<h2 id="h-${s.id}">${esc(s.title)} <span class="sid">#${s.id}</span></h2>
${s.body}
</section>`,
  )
  .join('\n')}
</body>
</html>
`;

const textbookDoc = ({ id, title, pages }) => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${id} ${esc(title)}（架空教材）</title>
<link rel="stylesheet" href="doc.css">
</head>
<body class="doc textbook">
<div class="banner" role="note">架空の模擬教材です（未承認）。実在の教材・社内基準の転記ではなく、技術的妥当性は検証されていません。</div>
<header>
<p class="docmeta"><span class="docid">${id}</span> ・ 模擬教材（スライド） ・ 版 demo-1</p>
<h1>${esc(title)}</h1>
</header>
<section id="p1" class="slide cover" aria-label="p.1 表紙">
<p class="page">p.1</p>
<h2>${esc(title)}</h2>
<p>設計ノウハウ活用デモ用の模擬教材（架空・未承認）／版 demo-1</p>
</section>
${pages
  .map(
    (p) => `<section id="${p.id}" class="slide" aria-labelledby="h-${p.id}">
<p class="page">${p.page} <span class="sid">#${p.id}</span></p>
<h2 id="h-${p.id}">${esc(p.title)}</h2>
<div class="slide-body">
<div class="slide-text">
<h3>基礎説明（${p.topic}）</h3>
${p.basics}
<h3>設計時の確認観点（${p.guideline}・参考／未承認）</h3>
${p.guide}
</div>
${fig(p.figure, p.figCaption)}
</div>
</section>`,
  )
  .join('\n')}
</body>
</html>
`;

const docs = {};

// ------------------------------------------------------------ 案件A
docs['A-D00'] = projectDoc({
  id: 'A-D00',
  title: '案件A 設計要求・工程構成・レビュー範囲',
  kind: '設計要求資料',
  project: 'PRJ-A 小型接触端子（架空）',
  stage: '—（前提資料）',
  note: '案件Aの設計前提と工程構成を整理した架空資料。',
  sections: [
    {
      id: 'background',
      title: '用途・目標形状・要求仕様',
      body:
        '<p>用途：小型機器の基板に実装し、相手側の平板端子に押し当てて導通させる信号用の接触端子。基部を基板にはんだ付けし、直角に立ち上がった接触部の面で相手端子を受ける。基板実装後は接触部の位置を調整できない。</p>' +
        fig('A-TARGET', '目標形状（代表寸法・架空）') +
        table(['項目', '狙い', '理由'], [
          ['接触部の曲げ角度', `90°（公差の具体値は${nr}）`, '角度がずれると接触位置と押し当て量が変わるため'],
          ['接触部の位置', '取付面から先端まで 2.3 mm、倒れなし', '基板実装後に調整できないため'],
          ['曲げ部の健全性', '曲げ部の外側に割れ・亀裂がないこと', '曲げ部は通電経路であり、割れは導通不良・破断の起点になるため'],
        ]) +
        '<p>形状上の特徴：接触部の側面の抜き端が曲げ線まで達しており、曲げの外側に抜き端面がかかる。</p>',
    },
    {
      id: 'requirements',
      title: '設計要求',
      body:
        fig('A-PRODUCT', '案件Aの製品模式図（L字状端子）') +
        table(['項目', '内容'], [
          ['製品形状', '基部と立上げ接触部を持つL字状端子'],
          ['材料系・板厚', 'りん青銅系、0.20 mm（仮想条件）'],
          ['重点品質', '曲げ角度、接触部位置、曲げ部の健全性'],
          ['ストリップ保持', 'キャリア保持を維持し、切離しは後段に配置する'],
          ['設備上の工程数', `制約あり（具体的な上限は${nr}）`],
          ['生産速度', nr],
          ['製品公差（具体値）', nr],
        ]) +
        '<p>設計方針：抜き端部の影響と曲げの影響を分けて検討し、切離しを後段に置く。</p>',
    },
    {
      id: 'stages',
      title: '工程構成',
      body:
        table(['工程ID', '工程', '目的'], [
          ['A-S01', 'パイロット穴抜き', '位置決め基準の形成'],
          ['A-S02', '外形抜き', '端子輪郭の形成'],
          ['A-S03', '予備曲げ', '中間形状の形成'],
          ['A-S04', '仕上げ曲げ', '最終角度・形状の形成'],
          ['A-S05', '切離し', 'キャリアから分離'],
        ]) +
        '<div class="figrow">' +
        ['A-S01', 'A-S02', 'A-S03', 'A-S04', 'A-S05'].map((s) => fig(s, `${s} 工程模式図`)).join('') +
        '</div>',
    },
    {
      id: 'review',
      title: 'レビュー範囲',
      body:
        '<p>A-S01（パイロット穴抜き）について、架空の設計レビューの記録対象範囲では懸念の記載はなかった。</p>' +
        '<p class="caution">これは当時の記録範囲に限った記述であり、全観点について確認済みであることを意味しない。レビューで扱った観点の一覧は' + nr + '。</p>',
    },
  ],
});

docs['A-D01'] = projectDoc({
  id: 'A-D01',
  title: '抜き端部と曲げ部の模式図・CAE比較メモ',
  kind: 'CAE比較メモ',
  project: 'PRJ-A 小型接触端子（架空）',
  stage: 'E2 CAE評価（架空）',
  note: '架空のCAE検討メモ。実解析の画像・数値ではない。',
  sections: [
    {
      id: 'risk',
      title: '懸念',
      body:
        fig('A-D01', '抜き端部（A-EDGE）と曲げ部（A-BEND）の位置関係') +
        '<p>外形抜き（A-S02）で形成される抜き端部（A-EDGE）が、後工程の曲げ（A-S03・A-S04）で曲げ部（A-BEND）の割れに関係する可能性を、設計段階で事前に懸念した。</p>' +
        '<p class="caution">発生した不具合ではなく事前の懸念である。端面状態と割れの関係は仮説。</p>',
    },
    {
      id: 'comparison',
      title: '比較',
      body:
        '<p>曲げ部近傍の外形・端部処理について、案A／案Bを比較する架空のCAE検討を行った。案Bを採用したという想定記録がある。</p>' +
        table(['案', '内容', '結果の記録', '採否'], [
          ['案A', `曲げ部近傍の外形・端部処理（具体的な形状は${nr}）`, `比較の詳細数値は${nr}`, '不採用'],
          ['案B', `曲げ部近傍の外形・端部処理（具体的な形状は${nr}）`, `比較の詳細数値は${nr}`, '採用（想定）'],
        ]) +
        `<p>採用理由の詳しい記述：${nr}</p>`,
    },
    {
      id: 'limits',
      title: '限界・未確認事項',
      body: ul([
        `比較の詳細数値・解析条件：${nr}`,
        `端面状態と実際の割れの関係：${nv}`,
        `試作での確認：${nv}`,
        `量産での確認：${nv}`,
      ]),
    },
  ],
});

docs['A-D02'] = projectDoc({
  id: 'A-D02',
  title: '一括曲げ／分割曲げの試作比較記録',
  kind: '試作比較記録',
  project: 'PRJ-A 小型接触端子（架空）',
  stage: 'E3 試作評価（架空）',
  note: '架空の試作比較記録。定性的な記述のみで、数値・統計グラフは含まない。',
  sections: [
    {
      id: 'conditions',
      title: '比較条件',
      body:
        fig('A-D02', '案1 一括曲げ／案2 予備＋仕上げ曲げの工程比較') +
        '<p>案件Aの前提（りん青銅系・板厚0.20 mm、L字状端子）で、一括曲げ（案1）と予備＋仕上げ曲げ（案2）を比較した架空の試作記録。</p>' +
        table(['項目', '記録'], [
          ['試作数量', nr],
          ['確認した形状項目', '仕上げ形状（曲げ部の形状ばらつき）'],
          ['具体的公差', nr],
          ['材料ロット', nr],
        ]),
    },
    {
      id: 'results',
      title: '結果',
      body:
        table(['案', '仕上げ形状のばらつき（定性的記述）', '工程数'], [
          ['案1 一括曲げ', '相対的に大きかった', '少ない'],
          ['案2 予備＋仕上げ曲げ', '相対的に小さかった', '多い'],
        ]) +
        '<p class="caution">相対的な比較の想定記録であり、数値や統計的有意差は記録されていない。</p>',
    },
    {
      id: 'limits',
      title: '限界・未確認事項',
      body: ul([
        `試作数量：${nr}`,
        `具体的公差：${nr}`,
        `材料ロット変動：${nv}`,
        `連続加工での挙動：${nv}`,
        `量産：${nv}`,
      ]),
    },
  ],
});

docs['A-D03'] = projectDoc({
  id: 'A-D03',
  title: '設計レビュー判断メモ（曲げ工程構成）',
  kind: '設計レビューメモ',
  project: 'PRJ-A 小型接触端子（架空）',
  stage: 'E1 設計検討（架空）',
  note: '架空の設計レビュー判断メモ。採用の記述は、対策の有効性が実証されたことを意味しない。',
  sections: [
    {
      id: 'risk',
      title: '懸念',
      body:
        '<p>重点品質である仕上げ形状について、一括曲げでは曲げ部（A-BEND）の局所変形・形状ばらつきが生じる可能性を事前に懸念した。</p>' +
        '<p>予備曲げ（A-S03）で作る中間形状が、後工程の仕上げ曲げ（A-S04）の仕上げ形状に影響する可能性も検討した（仮説）。</p>',
    },
    {
      id: 'decision',
      title: '判断',
      body:
        '<div class="flow"><span>要求：仕上げ形状の安定（曲げ角度・接触部位置）</span><span>→</span><span>比較：A-D02 試作比較記録</span><span>→</span><span>判断：予備＋仕上げ曲げを採用</span></div>' +
        '<p>工程数の増加より、重点品質である仕上げ形状の安定を優先し、予備＋仕上げ曲げ（案2）を採用した（架空の判断）。一括曲げ（案1）は不採用。</p>' +
        '<p>参照：A-D02 試作比較記録（#results）</p>',
    },
    {
      id: 'limits',
      title: '限界・未記録事項',
      body: ul([`設備上の工程数上限：${nr}`, `量産条件：${nr}`]),
    },
  ],
});

docs['A-D04'] = projectDoc({
  id: 'A-D04',
  title: '切離し後の姿勢変化と採用対策メモ',
  kind: '検討メモ',
  project: 'PRJ-A 小型接触端子（架空）',
  stage: 'E1 設計検討（架空）',
  note: '架空の検討メモ。対策後の評価記録はない。',
  sections: [
    {
      id: 'phenomenon',
      title: '現象',
      body:
        fig('A-D04', '切離し時の支持と、切離し後の姿勢変化（想定記録）') +
        '<p>切離し（A-S05）の後、端子の姿勢が変化したという想定記録。キャリア連結部（A-CARRIER）で切り離した後に顕在化した。</p>' +
        `<p>発生条件・頻度：${nr}　原因：${nr}</p>`,
    },
    {
      id: 'decision',
      title: '採用した対策',
      body: `<p>切離し時の支持方法を変更する対策を採用した。変更後の具体的な支持方法：${nr}</p>`,
    },
    {
      id: 'limits',
      title: '限界・未記録事項',
      body:
        ul([`比較した別案：${nr}`, `採用理由の詳細：${nr}`, `対策後の測定結果：${nr}`]) +
        '<p class="caution">対策後の状態を示す記録がないため、残留状態は不明。</p>',
    },
  ],
});

// ------------------------------------------------------------ 案件B
docs['B-D00'] = projectDoc({
  id: 'B-D00',
  title: '案件B 設計要求・工程構成',
  kind: '設計要求資料',
  project: 'PRJ-B 保持用ばね端子（架空）',
  stage: '—（前提資料）',
  note: '案件Bの設計前提と工程構成を整理した架空資料。',
  sections: [
    {
      id: 'background',
      title: '用途・目標形状・要求仕様',
      body:
        '<p>用途：小型機器のハウジングに組み込み、板状の部品の縁をばね部で上から押さえて保持する端子。基部をハウジングの溝に固定し、保持部で高さを稼ぎ、ばね部の先端側で相手部品を弾性的に押さえる。</p>' +
        fig('B-TARGET', '目標形状（代表寸法・架空）') +
        table(['項目', '狙い', '理由'], [
          ['ばね部の形状', '基部と平行', '角度で押さえる位置と力が変わるため'],
          ['保持部の位置（段差）', '1.2 mm', '押さえ量（たわみ量）が段差で決まるため'],
          ['搬送中の変形抑制', '曲げ後のばね部・保持部が変形しないこと', '先に曲げたばね部が突き出しており、送りや支持で触れると崩れるため'],
          ['最終形状の寸法ばらつき', `小さく（目標値は${nr}）`, '個体ごとの形状差が保持力の差になるため'],
        ]),
    },
    {
      id: 'requirements',
      title: '設計要求',
      body:
        fig('B-PRODUCT', '案件Bの製品模式図（段付き端子・側面）') +
        table(['項目', '内容'], [
          ['製品形状', '基部と2箇所の曲げ部を持つ段付き端子'],
          ['材料系・板厚', `銅合金系（詳細材質は${nr}）、0.30 mm（仮想条件）`],
          ['重点品質', 'ばね部（B-SPRING）形状、保持部（B-HOLD）位置、搬送時の変形抑制'],
          ['主な制約', 'キャリア保持、最終形状の寸法ばらつき低減'],
        ]) +
        '<p>設計方針：搬送時の支持と、複数曲げ部の形状変化を重視する。</p>',
    },
    {
      id: 'stages',
      title: '工程構成',
      body:
        table(['工程ID', '工程', '目的'], [
          ['B-S01', 'パイロット穴・外形抜き', '輪郭形成・位置決め'],
          ['B-S02', '第1曲げ', 'ばね部の中間形状（先端側の曲げ線2）'],
          ['B-S03', '第2曲げ', '保持部形状の形成（キャリア側の曲げ線1）'],
          ['B-S04', '切離し', '最終製品の分離'],
        ]) +
        '<p>曲げ順：キャリアから遠い先端側から曲げる。第1曲げで曲げ線2（保持部とばね部の境）を曲げてばね部を形成し、第2曲げで曲げ線1（基部と保持部の境）を曲げて保持部を立ち上げる。</p>' +
        '<div class="figrow">' +
        ['B-S01', 'B-S02', 'B-S03', 'B-S04'].map((s) => fig(s, `${s} 工程模式図`)).join('') +
        '</div>',
    },
    {
      id: 'limits',
      title: '限界・未確認事項',
      body: ul([`生産速度：${nv}`, `量産実績：${nv}`]),
    },
  ],
});

docs['B-D01'] = projectDoc({
  id: 'B-D01',
  title: '曲げ角度・形状の試作比較記録',
  kind: '試作比較記録',
  project: 'PRJ-B 保持用ばね端子（架空）',
  stage: 'E3 試作評価（架空）',
  note: '架空の試作比較記録。測定の数値は含まない。',
  sections: [
    {
      id: 'phenomenon',
      title: '現象',
      body:
        fig('B-D01', 'ばね部の角度ずれ（概念図）') +
        '<p>第1曲げ（B-S02）の後、ばね部（B-SPRING）の角度がずれた（顕在化）。</p>' +
        '<p>スプリングバック（除荷後の弾性回復）を原因仮説として検討した。<strong>原因は確定していない。</strong></p>' +
        '<p>第1曲げ後のばね部角度が、後工程の第2曲げ（B-S03）後の最終形状にも影響し得ると考えた（仮説）。</p>',
    },
    {
      id: 'comparison',
      title: '比較',
      body:
        table(['案', '内容', '記録', '採否'], [
          ['案1', '曲げ形状・加工条件の調整', `試作で選択（調整内容の具体値は${nr}）`, '採用（想定）'],
          ['案2', '工程構成の変更', `評価方法・不採用理由の詳細は${nr}`, '不採用'],
        ]) + '<p>両案を比較し、前者（案1）を試作で選択した想定記録。</p>',
    },
    {
      id: 'limits',
      title: '限界・未確認事項',
      body: ul([`測定の詳細数値：${nr}`, `長期の量産寸法ばらつき：${nv}`]),
    },
  ],
});

docs['B-D02'] = projectDoc({
  id: 'B-D02',
  title: '支持位置と干渉懸念のCAE比較記録',
  kind: 'CAE比較記録',
  project: 'PRJ-B 保持用ばね端子（架空）',
  stage: 'E2 CAE評価（一部・架空）',
  note: '架空のCAE比較記録。実解析の画像・数値ではない。',
  sections: [
    {
      id: 'risk',
      title: '懸念',
      body:
        '<p>第2曲げ（B-S03）の際に、保持部（B-HOLD）が変形する、または干渉が生じる可能性を事前に懸念した。干渉対象の詳細は' + nr + '。</p>',
    },
    {
      id: 'comparison',
      title: '比較',
      body:
        fig('B-D02', '従来支持と支持位置変更案の比較（概念）') +
        table(['案', '内容', '評価', '採否'], [
          ['案1', '支持位置変更', '一部CAE評価（架空）', '保留'],
          ['案2', '従来支持', '一部CAE評価（架空）', '保留'],
        ]) +
        `<p><strong>判断保留。</strong>どちらが有利かの結論・保留理由の詳細は${nr}。</p>`,
    },
    {
      id: 'limits',
      title: '限界・未確認事項',
      body: ul([`実際の干渉：${nv}`, `試作：${nv}`, `解析条件の詳細：${nr}`]),
    },
  ],
});

// ------------------------------------------------------------ 模擬教材
docs['K-D01'] = textbookDoc({
  id: 'K-D01',
  title: '曲げ加工の基礎・設計時の確認観点',
  pages: [
    {
      id: 'p2', page: 'p.2', title: 'スプリングバック', topic: 'K01', guideline: 'G01', figure: 'K01',
      figCaption: '負荷時と除荷後の曲げ形状の対比',
      basics: '<p>スプリングバックは、除荷後の弾性回復に伴う角度・形状の変化。</p><p>着目因子：材料特性、板厚、曲げ形状。</p>',
      guide: '<p>材料・形状・補正条件を確認し、加工後の角度測定や条件比較を検討する。</p><p>補正量を一律には決めない。</p>',
    },
    {
      id: 'p3', page: 'p.3', title: '曲げ割れ', topic: 'K02', guideline: 'G02', figure: 'K02',
      figCaption: '曲げ外側・抜き端面の位置',
      basics: '<p>曲げ部の割れには、引張変形、材料、形状、端面状態が関係し得る。</p>',
      guide: '<p>曲げ部と抜き端面の位置関係、材料条件、曲げ形状を確認し、必要に応じ試作観察や解析を検討する。</p><p>原因は条件ごとに検証する。</p>',
    },
    {
      id: 'p4', page: 'p.4', title: '工程分割', topic: 'K06', guideline: 'G06', figure: 'K06',
      figCaption: '一括曲げと予備＋仕上げ曲げの工程対比',
      basics: '<p>工程分割は、中間形状、変形配分、工程数のトレードオフを伴う。</p>',
      guide: '<p>一括曲げと分割曲げを、要求形状、支持条件、変形配分、許容工程数から比較する。</p><p>分割曲げを常に推奨しない。</p>',
    },
  ],
});

docs['K-D02'] = textbookDoc({
  id: 'K-D02',
  title: '抜き加工の基礎・端面品質',
  pages: [
    {
      id: 'p2', page: 'p.2', title: '打抜きクリアランス', topic: 'K03', guideline: 'G03', figure: 'K03',
      figCaption: 'パンチ・ダイ・板材と間隙の模式断面',
      basics: '<p>打抜きクリアランスは、端面形成に関わる工具間隙。</p>',
      guide: '<p>板厚、工具間隙、端面品質を確認する。</p><p>材料や加工条件に応じて評価し、数値の推奨条件は示さない。</p>',
    },
    {
      id: 'p3', page: 'p.3', title: 'バリ・端面状態', topic: 'K04', guideline: 'G04', figure: 'K04',
      figCaption: '抜き端面とバリ側、後加工部位の位置関係',
      basics: '<p>バリや端面状態は、後工程との関係を考慮する必要がある。</p>',
      guide: '<p>バリの向き、端面と後加工部位の位置関係を確認する。</p><p>個別案件でのバリの実測・影響は記録から確認する。</p>',
    },
  ],
});

docs['K-D03'] = textbookDoc({
  id: 'K-D03',
  title: '搬送・キャリア設計の基礎',
  pages: [
    {
      id: 'p2', page: 'p.2', title: '保持・支持・切離し', topic: 'K05', guideline: 'G05', figure: 'K05',
      figCaption: 'キャリア保持時と切離し後の模式図',
      basics: '<p>搬送・切離しにおける保持や支持の状態は、拘束と変形に関係し得る。</p>',
      guide: '<p>搬送時の保持、支持位置、切離し後の姿勢を確認する。</p><p>具体的な支持方法の適用可否は、製品形状・工程条件ごとに判断する。</p>',
    },
  ],
});

const css = `:root{--fg:#1e293b;--sub:#64748b;--line:#e2e8f0;--accent:#2563eb;--warn:#b45309;--bg:#fff;--hl:#eff6ff}
*{box-sizing:border-box}
body.doc{margin:0;padding:0 24px 48px;font-family:'Noto Sans JP','Hiragino Sans','Yu Gothic',system-ui,sans-serif;color:var(--fg);background:var(--bg);font-size:14px;line-height:1.7}
.banner{position:sticky;top:0;z-index:1;margin:0 -24px 16px;padding:6px 24px;background:#fef3c7;color:#78350f;font-size:12px;border-bottom:1px solid #fcd34d}
h1{font-size:20px;margin:4px 0 12px}
h2{font-size:16px;margin:0 0 8px;padding-bottom:4px;border-bottom:1px solid var(--line)}
h3{font-size:13px;margin:12px 0 4px;color:var(--sub)}
.docmeta{margin:0;color:var(--sub);font-size:12px}
.docid{font-weight:700;color:var(--fg)}
.sid{font-weight:400;font-size:11px;color:var(--sub);font-family:ui-monospace,monospace}
table{border-collapse:collapse;width:100%;margin:8px 0;font-size:13px}
th,td{border:1px solid var(--line);padding:4px 8px;text-align:left;vertical-align:top}
th{background:#f8fafc;font-weight:600;white-space:nowrap}
table.meta th{width:9em}
section{margin:16px 0;padding:12px 16px;border:1px solid var(--line);border-radius:6px;scroll-margin-top:48px}
section:target,section.is-target{border-color:var(--accent);background:var(--hl);box-shadow:0 0 0 2px rgba(37,99,235,.25)}
figure{margin:8px 0;max-width:420px}
figure img{width:100%;height:auto;border:1px solid var(--line);border-radius:4px;background:#fff}
figcaption{font-size:11px;color:var(--sub)}
.figrow{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}
.figrow figure{max-width:none}
.nr{display:inline-block;padding:0 6px;border:1px dashed var(--sub);border-radius:3px;font-size:12px;color:var(--sub);background:#f8fafc}
.caution{color:var(--warn);font-size:13px}
.flow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px;margin:4px 0 8px}
.flow span:nth-child(odd){padding:2px 8px;border:1px solid var(--line);border-radius:4px;background:#f8fafc}
.slide{aspect-ratio:auto;min-height:280px}
.slide .page{margin:0;font-size:12px;color:var(--sub)}
.slide-body{display:grid;grid-template-columns:1fr 360px;gap:16px;align-items:start}
.cover{display:flex;flex-direction:column;justify-content:center}
@media (max-width:760px){.slide-body{grid-template-columns:1fr}}
`;

writeFileSync(join(out, 'doc.css'), css);
for (const [id, html] of Object.entries(docs)) writeFileSync(join(out, `${id}.html`), html);
console.log(`${Object.keys(docs).length} documents written to`, out);
