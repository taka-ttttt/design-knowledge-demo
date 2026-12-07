// CP1（D0完了時）のデータ確認用HTMLを出力する（npm run review:data）。
// fixture・図・資料本文を1ファイルにまとめ、アプリを起動せずに内容を確認できるようにする。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dataset, getStageGuidelines } from '../src/data/repository';
import * as L from '../src/domain/labels';
import type { Condition, EvidenceRef, Figure } from '../src/domain/types';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const outDir = join(root, 'docs', 'review');
mkdirSync(outDir, { recursive: true });

const esc = (s: unknown) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const svgData = (src: string) =>
  `data:image/svg+xml;base64,${Buffer.from(readFileSync(join(pub, src.replace(/^\//, '')))).toString('base64')}`;
const refs = (rs: EvidenceRef[]) =>
  rs.length ? rs.map((r) => `<code>${r.evidenceId}#${r.sectionId}</code>`).join(' ') : '<span class="nr">出典なし</span>';
const list = (xs: string[]) => (xs.length ? `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<span class="nr">記録なし</span>');
const stripTags = (h: string) => h.replace(/<[^>]+>/g, '');
// 表はスマホ幅でカード形式に切り替える（各セルに見出しを data-label で持たせる）
const tbl = (head: string[], rows: string[][]) =>
  `<table class="cards"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => `<td data-label="${esc(stripTags(head[i] ?? ''))}">${c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;
const val = (c: Condition) =>
  c.value === null ? `<span class="nr">${L.conditionStateLabel[c.state]}</span>` : `${esc(c.value)}${c.unit ? ` ${esc(c.unit)}` : ''}`;
const figHtml = (f: Figure) => {
  const markers = f.markers
    .map(
      (m) =>
        `<span class="mk" style="left:${(m.x / f.viewBox.width) * 100}%;top:${(m.y / f.viewBox.height) * 100}%" title="${esc(m.label)}">${esc(m.partId ?? '')}</span>`,
    )
    .join('');
  return `<figure class="fig"><div class="figbox"><img src="${svgData(f.src)}" alt="${esc(f.alt)}">${markers}</div><figcaption><code>${f.id}</code> ${esc(f.kindLabel)}<br>${esc(f.alt)}</figcaption></figure>`;
};
const F = new Map(dataset.figures.map((f) => [f.id, f]));

const sections: string[] = [];

// ---------------- 0. はじめに ----------------
sections.push(`
<section id="intro">
<h2>0. この資料について</h2>
<p>D0（情報モデル・fixture）で作成したデモデータの全体を、アプリを起動せずに確認するための資料です。画面はまだありません。</p>
<p>すべて仕様書の第7〜8章を入力に作成した<strong>架空のデータ</strong>です。仕様書に記載のない値・理由・結果は補わず、「未記録」「未確認」として扱っています。</p>
<h3>特に見ていただきたい点</h3>
<ol>
<li><strong>技術的な自然さ</strong>：案件A/Bの前提・工程・リスク・5課題の判断内容、トピック・指針の文面に、金型設計の観点で不自然な点はないか。</li>
<li><strong>言い回し</strong>：「未記録」「未確認」「仮説」「事前懸念／顕在化」などの使い分けが、設計者にとって誤解のない表現か。</li>
<li><strong>仕様書からの補足・解釈</strong>（下の一覧）：仕様書に明記がなく、私が補った・解釈した箇所です。可否をご判断ください。</li>
<li><strong>図</strong>：工程模式図・教材図が、加工段階の変化や現象の説明として違和感がないか（実寸ではない前提）。</li>
</ol>
<h3>仕様書からの補足・解釈した箇所</h3>
${tbl(['#', '箇所', '内容', '理由'], [
  ['案件A 設計方針 A-P03', '「工程数の増加より仕上げ形状の安定を優先」をトレードオフとして案件の設計方針欄にも表示（種別：トレードオフ／A-I02での判断）', '4.3節「設計方針・トレードオフ」の分類に合わせた。A-D03の判断が出典'],
  ['案件B 設計方針', '7.2節の1文を「搬送時の支持を重視（B-P01）」「複数曲げ部の形状変化を重視（B-P02）」の2件に分割', '方針ごとに関連する工程・リスクへリンクするため（S02の要件）'],
  ['設計前提の項目', '製品公差（具体値）・詳細材質・量産での確認などを「未記録」の項目として明示的に追加', '条件差比較（S07）で「比較不能」を示すため。値は作っていない'],
  ['工程固有条件', 'A-S02「曲げ部近傍の外形・端部処理＝案B採用」「打抜きクリアランス＝未記録」、A-S03「中間曲げ角度＝未記録」、B-S03「支持位置＝判断保留（仮定）」等', 'S03で案件共通条件と工程固有条件を区別して表示するため'],
  ['B-R01 → B-S03 の影響', '影響の説明文「第1曲げ後のばね部角度が第2曲げ後の最終形状に影響する可能性（仮説）」を作成し、資料B-D01の#phenomenonにも同じ記述を追加', '7.3節に影響関係はあるが説明文・出典がなかったため'],
  ['B-R02 の現象', '「干渉」の対象が仕様書にないため「干渉対象の詳細は記録なし」と明記', '記載のない事実を補わないため'],
  ['A-I01 の案A／案B', '案の具体的な内容は「記載なし」とし、狙いは共通の「抜き端部の影響を抑える」とした。案Aは「不採用」、不採用理由は記録なし', '仕様書は「案Bを採用した想定」のみ'],
  ['B-I01 の案2（工程構成変更）', '採否を「不採用」、評価記録なし・不採用理由は記録なしとした', '仕様書は「前者を試作で選択した想定」のみ'],
  ['A-I03 の評価段階', '検討メモをE1（設計検討）の評価として登録。「対策の効果を示す記録はない」と明記', '7.4節「E1：現象・採用の検討メモ」に従った'],
  ['各課題の「なぜ重要か」「再利用時の確認候補」', '各課題の重要性の説明と、条件差比較で表示する確認候補（材料・板厚・形状などの項目別）を作成', 'S04・S07の表示項目。重点品質と7.5節の注意事項から作成'],
  ['知識の分類', '「材料特性」「金型構造」を<strong>未整備</strong>の分類として追加', 'S08「未整備の分類として示してもよい」に従った'],
  ['トピックの関連分類・関連トピック', '例：K02（曲げ割れ）の関連分類に抜き加工、K01の関連トピックにK02・K06 など', '7.7節に指定がないため、説明の焦点から設定'],
  ['部位', 'A-EDGE（抜き端部）、A-BEND（曲げ部）、A-CARRIER（キャリア連結部）、B-SPRING（ばね部）、B-HOLD（保持部）の5部位に限定', '7.3節の例をそのまま採用。接触部などは追加していない'],
  ['教材の表紙', '各模擬教材に p.1（表紙）を追加', 'スライド資料らしさのため。参照はp.2以降のみ'],
  ['案件Bの曲げ順と部位の配置（CP1で修正）', '先端側の曲げ線2を第1曲げ、キャリア側の曲げ線1を第2曲げとした。仕様の「第1曲げ＝ばね部」「第2曲げ＝保持部」を保つため、部位は 基部 → 保持部（立ち上がり）→ ばね部（先端）の順に配置。B-S02に工程固有条件「曲げ順」を追加', 'CP1のご指摘（先端から曲げるのが一般的）'],
  ['A-D04の図（CP1で修正）', '切離し後の姿勢変化を、他の工程図と同じ平面図（ストリップ上面）で表示。姿勢変化の向き・量は記録なしと明記', 'CP1のご指摘（側面図への切り替わりが不自然）'],
  ['検索辞書', '19グループの同義語辞書を作成（例：スプリングバック↔角度戻り・角度ずれ）', '9.2節の例を拡張。完全同義ではなく検索拡張として扱う'],
].map((r, i) => [String(i + 1), ...r]))}
<h3>件数</h3>
${tbl(['案件', '工程', '部位', 'リスク', '検討課題', 'トピック', '指針', '資料（案件8＋教材3）', '図'], [[
  String(dataset.projects.length), String(dataset.stages.length), String(dataset.parts.length), String(dataset.risks.length),
  String(dataset.issues.length), String(dataset.topics.length), String(dataset.guidelines.length), String(dataset.evidence.length), String(dataset.figures.length),
]])}
</section>`);

// ---------------- 1. 案件 ----------------
for (const p of dataset.projects) {
  const stages = dataset.stages.filter((s) => s.projectId === p.id).sort((a, b) => a.order - b.order);
  const risks = dataset.risks.filter((r) => r.projectId === p.id);
  sections.push(`
<section id="${p.id}">
<h2>1-${p.code}. 案件${p.code}：${esc(p.title)}（${p.id}）</h2>
<div class="two">
<div>
<p>${esc(p.productSummary)}</p>
<p><b>主要加工：</b>${esc(p.mainOperations)}<br><b>検証の概要：</b>${esc(p.verificationSummary)}</p>
</div>
<div>${p.figureIds.map((f) => figHtml(F.get(f)!)).join('')}</div>
</div>
<h3>設計前提（案件共通条件）</h3>
${tbl(['ID', '分類', '項目', '値', '状態', '出典', '注記'], p.conditions.map((c) => [
  `<code>${c.id}</code>`, L.conditionCategoryLabel[c.category], esc(c.label), val(c), L.conditionStateLabel[c.state], refs(c.sourceRefs), esc(c.note),
]))}
<h3>設計方針</h3>
${tbl(['ID', '種別', '方針', '理由', '関連工程', '関連リスク', '出典'], p.policies.map((pol) => [
  `<code>${pol.id}</code>`, pol.kind === 'policy' ? '設計方針' : 'トレードオフ', esc(pol.statement), esc(pol.reason), pol.stageIds.join(', '), pol.riskIds.join(', '), refs(pol.sourceRefs),
]))}
<h3>工程構成</h3>
${tbl(['ID', '工程', '種別', '目的', '入力→出力', '工程固有条件', '記録カバレッジ', '部位'], stages.map((s) => [
  `<code>${s.id}</code>`, esc(s.name), s.operationTypes.map((o) => L.operationTypeLabel[o]).join('・'), esc(s.purpose),
  `${esc(s.inputSummary)} → ${esc(s.outputSummary)}`,
  s.conditions.length ? s.conditions.map((c) => `${esc(c.label)}：${val(c)}${c.note ? `<br><small>${esc(c.note)}</small>` : ''}`).join('<hr>') : '<span class="nr">なし</span>',
  `<b>${L.coverageLabel[s.coverage]}</b><br><small>${esc(s.coverageNote)}</small><br>${s.coverageSourceRefs.length ? refs(s.coverageSourceRefs) : ''}`,
  s.partIds.join(', ') || '—',
]))}
<div class="figgrid">${stages.flatMap((s) => s.figureIds).map((f) => figHtml(F.get(f)!)).join('')}</div>
<h3>リスク（ユニーク ${risks.length} 件）</h3>
${tbl(['ID', 'リスク・現象', '認識契機', '認識の理由', '部位', '着目／発生想定工程', '影響先（確度・説明）', '検討進捗', '対策後の状態', '課題', '出典'], risks.map((r) => [
  `<code>${r.id}</code>`, `<b>${esc(r.title)}</b><br>${esc(r.phenomenon)}`, L.recognitionLabel[r.recognition], esc(r.rationale), r.partIds.join(', '),
  `${r.attentionStageIds.join(', ')}／${r.originStageIds.join(', ')}`,
  r.impactLinks.length ? r.impactLinks.map((l) => `${l.stageId}（${L.certaintyLabel[l.certainty]}）：${esc(l.explanation)} ${refs(l.sourceRefs)}`).join('<br>') : '<span class="nr">なし</span>',
  L.progressLabel[r.progress], `${L.residualLabel[r.residual.state]}：${esc(r.residual.description)} ${refs(r.residual.sourceRefs)}`,
  r.issueIds.join(', '), refs(r.sourceRefs),
]))}
</section>`);
}

// ---------------- 2. 検討課題 ----------------
sections.push(`<section id="issues"><h2>2. 検討課題（代表5課題）</h2>${dataset.issues
  .map((i) => {
    const alt = new Map(i.alternatives.map((a) => [a.id, a.name]));
    return `
<article class="issue" id="${i.id}">
<h3><code>${i.id}</code> ${esc(i.title)} <small>（${i.projectId} / ${i.riskIds.join(', ')}）</small></h3>
<div class="two">
<div>
<p><b>判断したいこと：</b>${esc(i.question)}</p>
<p><b>なぜ重要か：</b>${esc(i.importance)}</p>
<p><b>判断結果の要約：</b>${esc(i.resultSummary)}</p>
<p><b>関連条件：</b>${i.conditionIds.join(', ')}</p>
</div>
<div>${i.figureIds.map((f) => figHtml(F.get(f)!)).join('')}</div>
</div>
<h4>原因仮説</h4>
${i.hypotheses.length ? tbl(['仮説', '状態', '根拠・注記', '出典'], i.hypotheses.map((h) => [esc(h.statement), L.hypothesisStatusLabel[h.status], esc(h.basis), refs(h.sourceRefs)])) : '<p><span class="nr">原因仮説の記録なし</span></p>'}
<h4>案比較</h4>
${i.alternativesNote ? `<p class="note">${esc(i.alternativesNote)}</p>` : ''}
${tbl(['案', '狙い', '長所', '短所', '採否', '採否理由', '出典'], i.alternatives.map((a) => [
  esc(a.name), esc(a.intent), list(a.pros), list(a.cons), `<b>${L.outcomeLabel[a.outcome]}</b>`, a.decisionReason ? esc(a.decisionReason) : '<span class="nr">記録なし</span>', refs(a.sourceRefs),
]))}
<h4>評価</h4>
${tbl(['評価段階', '方法', '対象案', '条件', '結果', '限界', '出典'], i.evaluations.map((e) => [
  `<b>${e.evidenceStage}</b> ${L.evidenceStageLabel[e.evidenceStage]}`, esc(e.method), e.alternativeIds.map((a) => esc(alt.get(a))).join('<br>'), esc(e.conditions), esc(e.result), esc(e.limits), refs(e.sourceRefs),
]))}
<h4>検討経緯（日付は未記録のため順序のみ）</h4>
${tbl(['順', '種別', '内容', '出典'], i.events.map((e) => [String(e.order), L.eventKindLabel[e.kind], esc(e.summary), refs(e.sourceRefs)]))}
<h4>判断</h4>
${tbl(['採否', '対象案', '理由', '優先した要求', '根拠評価', '出典'], i.decisions.map((d) => [
  `<b>${L.outcomeLabel[d.outcome]}</b>`, d.alternativeId ? esc(alt.get(d.alternativeId)) : '—', d.reason ? esc(d.reason) : '<span class="nr">記録なし</span>',
  d.prioritized.length ? esc(d.prioritized.join('、')) : '<span class="nr">記録なし</span>', d.basisEvaluationIds.join(', ') || '—', refs(d.sourceRefs),
]))}
<div class="three">
<div><h4>適用条件</h4><p>${esc(i.applicability)}</p></div>
<div><h4>未確認・未記録事項</h4>${list(i.unknowns)}</div>
<div><h4>次の確認候補</h4>${list(i.nextChecks)}</div>
</div>
<h4>再利用時の確認候補（条件差比較で表示）</h4>
${tbl(['条件キー', '確認候補'], i.reuseChecks.map((r) => [`<code>${r.conditionKey}</code>`, esc(r.check)]))}
<p><b>検索タグ：</b>${i.tags.map(esc).join('、')}</p>
</article>`;
  })
  .join('')}</section>`);

// ---------------- 3. ナレッジ ----------------
sections.push(`
<section id="knowledge">
<h2>3. 設計ナレッジ（基礎知識・設計指針）</h2>
<h3>分類</h3>
${tbl(['ID', '分類', '状態', '概要'], dataset.categories.map((c) => [`<code>${c.id}</code>`, esc(c.title), c.status === 'available' ? '整備済み' : '<span class="nr">未整備</span>', esc(c.summary)]))}
<h3>トピック（基礎知識）</h3>
${dataset.topics
  .map(
    (t) => `<article class="topic"><h4><code>${t.id}</code> ${esc(t.title)} <small>主分類：${t.primaryCategoryId}／関連分類：${t.relatedCategoryIds.join(', ') || 'なし'}／${L.knowledgeKindLabel[t.authority.kind]}・${L.approvalLabel[t.authority.approval]}・版 ${t.authority.revision}</small></h4>
<div class="two"><div>
<p><b>概要：</b>${esc(t.summary)}</p><p><b>原理：</b>${esc(t.principle)}</p>
<p><b>影響因子：</b>${t.factors.map(esc).join('、')}</p><p><b>説明の適用範囲：</b>${esc(t.scopeNote)}</p>
<p><b>関連トピック：</b>${t.relatedTopicIds.join(', ')}　<b>工程種別：</b>${t.operationTypes.map((o) => L.operationTypeLabel[o]).join('・')}　<b>出典：</b>${refs(t.sourceRefs)}</p>
</div><div>${t.figureIds.map((f) => figHtml(F.get(f)!)).join('')}</div></div></article>`,
  )
  .join('')}
<h3>設計指針（参考・架空・未承認）</h3>
${tbl(['ID', '指針・確認観点', '理由', '適用条件', '限界', '確認方法の候補', '候補工程種別', 'トピック', '出典'], dataset.guidelines.map((g) => [
  `<code>${g.id}</code>`, `<b>${esc(g.title)}</b><br>${esc(g.checkPoint)}`, esc(g.rationale), esc(g.applicability), esc(g.limitations), list(g.checkMethods),
  g.operationTypes.map((o) => L.operationTypeLabel[o]).join('・'), g.topicIds.join(', '), refs(g.sourceRefs),
]))}
<h3>トピック ↔ 検討課題（手動定義の関係）</h3>
${tbl(['トピック', '課題', '関係', '関連理由', '出典'], dataset.topicIssueLinks.map((l) => [l.topicId, l.issueId, L.topicIssueRelationLabel[l.relation], esc(l.explanation), refs(l.sourceRefs)]))}
<h3>工程 ↔ 指針（明示的な記録対応）</h3>
${tbl(['工程', '指針', '課題', '対応', '説明', '出典'], dataset.stageGuidelineLinks.map((l) => [l.stageId, l.guidelineId, l.issueIds.join(', '), L.stageGuidelineRelationLabel[l.relation], esc(l.explanation), refs(l.sourceRefs)]))}
<h3>工程別の一般確認観点（工程種別からの候補と記録の対応）</h3>
<p class="note">適用可否はすべて「未確認」。候補に出ることは、その工程で検討したことを意味しない。</p>
${tbl(['工程', '候補指針と記録の対応'], dataset.stages.map((s) => [
  `<code>${s.id}</code> ${esc(s.name)}`,
  getStageGuidelines(s.id).map((v) => `${v.guideline.id}：${v.recordStatus === 'record_exists' ? v.links.map((l) => `${L.stageGuidelineRelationLabel[l.relation]}（${l.issueIds.join(', ')}）`).join('／') : '関連する検討記録なし'}`).join('<br>'),
]))}
</section>`);

// ---------------- 4. 資料 ----------------
const docBodies = dataset.evidence
  .map((e) => {
    const html = readFileSync(join(pub, e.contentPath.replace(/^\//, '')), 'utf8');
    const body = html
      .replace(/^[\s\S]*<body[^>]*>/, '')
      .replace(/<\/body>[\s\S]*$/, '')
      .replace(/src="\.\.\/figures\/([^"]+)"/g, (_, f) => `src="${svgData(`/demo-assets/figures/${f}`)}"`)
      .replace(/ id="/g, ` id="${e.id}-`)
      .replace(/ aria-labelledby="/g, ` aria-labelledby="${e.id}-`);
    return `<article class="evdoc" id="doc-${e.id}"><div class="evmeta"><code>${e.id}</code> ${esc(e.title)}｜${L.evidenceDocTypeLabel[e.type]}｜版 ${e.revision}｜${esc(e.verificationNote)}｜節：${e.sections.map((s) => `${s.pageLabel ?? ''}#${s.id}`).join(' ')}</div><div class="doc">${body}</div></article>`;
  })
  .join('');
const docCss = readFileSync(join(pub, 'demo-assets', 'evidence', 'doc.css'), 'utf8')
  .replace(/body\.doc\{[^}]*\}/, '')
  .replace(/\.banner\{[^}]*\}/, '.banner{margin:0 0 12px;padding:6px 12px;background:#fef3c7;color:#78350f;font-size:12px;border:1px solid #fcd34d;border-radius:4px}')
  .replace(/(^|\})\s*([^{}@]+)\{/g, (_m, b, sel) => `${b}\n${sel.split(',').map((s: string) => (s.trim().startsWith(':root') ? s : `.doc ${s.trim()}`)).join(',')}{`);
sections.push(`<section id="evidence"><h2>4. 根拠資料・模擬教材（11件・本文）</h2><p class="note">アプリではこの本文を資料プレビュー（S05）で該当節にスクロールして表示します。</p>${docBodies}</section>`);

// ---------------- 5. 辞書 ----------------
sections.push(`<section id="dictionary"><h2>5. 検索辞書（同義語・検索拡張）</h2>${tbl(['グループ', '代表語', '展開語'], dataset.dictionary.map((g) => [`<code>${g.id}</code>`, esc(g.label), g.terms.map(esc).join('、')]))}</section>`);

const toc = [
  ['intro', '0. この資料について'],
  ...dataset.projects.map((p) => [p.id, `1-${p.code}. 案件${p.code}`]),
  ['issues', '2. 検討課題'],
  ['knowledge', '3. 設計ナレッジ'],
  ['evidence', '4. 資料本文'],
  ['dictionary', '5. 検索辞書'],
];

const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>CP1 データ確認資料（設計ノウハウ活用デモ・架空データ）</title>
<style>
:root{--fg:#1e293b;--sub:#64748b;--line:#e2e8f0;--accent:#2563eb}
*{box-sizing:border-box}
body{margin:0;font-family:'Noto Sans JP','Hiragino Sans','Yu Gothic',system-ui,sans-serif;color:var(--fg);font-size:13px;line-height:1.6;background:#f8fafc}
header.top{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--line);padding:8px 20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
header.top b{font-size:15px}
header.top nav a{margin-right:12px;color:var(--accent);text-decoration:none}
.banner-top{background:#fef3c7;color:#78350f;padding:4px 20px;font-size:12px;border-bottom:1px solid #fcd34d}
main{max-width:1400px;margin:0 auto;padding:16px 20px 64px}
main>section{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px 20px;margin:16px 0}
h2{font-size:18px;margin:0 0 12px;padding-bottom:6px;border-bottom:2px solid var(--line)}
h3{font-size:15px;margin:18px 0 6px}
h4{font-size:13px;margin:12px 0 4px;color:#334155}
table{border-collapse:collapse;width:100%;margin:6px 0 10px;font-size:12px}
th,td{border:1px solid var(--line);padding:4px 6px;text-align:left;vertical-align:top}
th{background:#f8fafc;white-space:nowrap}
td ul{margin:0;padding-left:16px}
code{font-family:ui-monospace,monospace;font-size:11px;background:#f1f5f9;padding:0 3px;border-radius:3px}
.nr{display:inline-block;padding:0 5px;border:1px dashed var(--sub);border-radius:3px;color:var(--sub);background:#f8fafc;font-size:11px}
.note{color:#b45309}
.two{display:grid;grid-template-columns:1fr 380px;gap:16px;align-items:start}
.three{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.figgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin:8px 0}
.fig{margin:0}
.figbox{position:relative;border:1px solid var(--line);border-radius:4px;background:#fff}
.figbox img{display:block;width:100%;height:auto}
.mk{position:absolute;transform:translate(-50%,-50%);background:var(--accent);color:#fff;font-size:9px;padding:0 4px;border-radius:8px;white-space:nowrap;opacity:.9}
figcaption{font-size:11px;color:var(--sub)}
.issue,.topic{border-top:1px solid var(--line);padding-top:10px;margin-top:14px}
.evdoc{border:1px solid var(--line);border-radius:8px;margin:14px 0;overflow:hidden}
.evmeta{background:#f1f5f9;padding:6px 10px;font-size:12px}
.evdoc .doc{padding:0 12px 8px}
${docCss}
.doc section:target{box-shadow:none}
header.top nav{display:flex;gap:4px 12px;flex-wrap:wrap}
header.top nav a{margin-right:0;white-space:nowrap}
img{max-width:100%}
main>section,.issue,.topic,.evdoc{scroll-margin-top:96px}
.doc table{display:block;overflow-x:auto}
@media (max-width:900px){
  .two{grid-template-columns:1fr}
  .three{grid-template-columns:1fr;gap:4px}
  .figgrid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}
}
@media (max-width:700px){
  body{font-size:14px}
  header.top{padding:6px 12px;gap:4px}
  header.top nav{flex-wrap:nowrap;overflow-x:auto;width:100%;padding-bottom:4px;-webkit-overflow-scrolling:touch}
  header.top nav a{font-size:13px;padding:2px 8px;border:1px solid var(--line);border-radius:999px}
  .banner-top{padding:4px 12px}
  main{padding:8px 8px 48px}
  main>section{padding:12px;border-radius:8px;margin:10px 0}
  h2{font-size:16px}
  h3 small,h4 small{display:block}
  table.cards,table.cards tbody,table.cards tr,table.cards td{display:block;width:100%}
  table.cards thead{display:none}
  table.cards{border:0;font-size:13px}
  table.cards tr{border:1px solid var(--line);border-radius:8px;margin:0 0 10px;padding:6px 10px;background:#fff;box-shadow:0 1px 2px rgba(15,23,42,.05)}
  table.cards td{border:0;border-bottom:1px dashed var(--line);padding:5px 0;display:grid;grid-template-columns:6.5em 1fr;gap:8px;overflow-wrap:anywhere}
  table.cards td:last-child{border-bottom:0}
  table.cards td::before{content:attr(data-label);font-weight:600;color:var(--sub);font-size:12px}
  table.cards td:first-child{font-weight:600}
  .evdoc .doc{padding:0 8px 8px}
  .doc section{padding:10px}
  .doc .slide-body{grid-template-columns:1fr}
  .doc figure{max-width:none}
  .doc th{white-space:normal}
  .evmeta{font-size:11px;overflow-wrap:anywhere}
  .mk{font-size:8px}
  table.cards td:empty{display:none}
  .doc .slide{min-height:0}
  .doc .cover{padding:16px 10px}
}
</style></head>
<body>
<div class="banner-top">架空のデモデータです。実在の設計・実測・実解析・社内基準ではありません。生成：npm run review:data</div>
<header class="top"><b>CP1 データ確認資料</b><nav>${toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav></header>
<main>${sections.join('\n')}</main>
</body></html>`;

const outPath = join(outDir, 'cp1-data-review.html');
writeFileSync(outPath, html);
console.log('written', outPath, `${(html.length / 1024).toFixed(0)} KB`);
