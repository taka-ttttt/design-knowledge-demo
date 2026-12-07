import type { Evidence } from '../../domain/types';

/*
 * 根拠資料・教材（仕様書 7.6、7.9、7.10）。計11資料。
 * 本文は public/demo-assets/evidence/<ID>.html に置き、節IDを section 要素の id と一致させる。
 */

const base = '/demo-assets/evidence/';

export const evidence: Evidence[] = [
  {
    id: 'A-D00', scope: 'project', projectId: 'PRJ-A',
    title: '案件A 設計要求・工程構成・レビュー範囲', type: 'design_requirements',
    revision: 'demo-1', date: null, contentPath: `${base}A-D00.html`,
    sections: [
      { id: 'background', title: '用途・目標形状・要求仕様', summary: '基板実装の信号用接触端子（架空）。基部2.5×2.0 mm、接触部1.5×2.3 mm、曲げ90°。接触部の角度・位置、曲げ部に割れがないことを要求する。' },
      { id: 'requirements', title: '設計要求', summary: 'りん青銅系、板厚0.20 mm。曲げ角度・接触部位置・曲げ部健全性を重視。キャリア保持を維持し切離しは後段。工程数上限・生産速度は未記録。' },
      { id: 'stages', title: '工程構成', summary: 'A-S01パイロット穴抜き〜A-S05切離しの5工程。' },
      { id: 'review', title: 'レビュー範囲', summary: 'A-S01について架空レビューの記録対象範囲では懸念の記載なし。全観点の確認済みを意味しない。' },
    ],
    figureIds: ['FIG-A-PRODUCT', 'FIG-A-TARGET', 'FIG-A-S01', 'FIG-A-S02', 'FIG-A-S03', 'FIG-A-S04', 'FIG-A-S05'],
    verificationNote: '架空の設計要求資料。実在の製品・顧客要求ではない。',
    isSynthetic: true,
  },
  {
    id: 'A-D01', scope: 'project', projectId: 'PRJ-A',
    title: '抜き端部と曲げ部の模式図・CAE比較メモ', type: 'cae_memo',
    revision: 'demo-1', date: null, contentPath: `${base}A-D01.html`,
    sections: [
      { id: 'risk', title: '懸念', summary: '抜き端部が後工程の曲げ部割れに関係する可能性を事前に懸念した。' },
      { id: 'comparison', title: '比較', summary: '外形・端部処理の案A/Bを比較した架空CAE検討。案B採用の想定記録。' },
      { id: 'limits', title: '限界・未確認事項', summary: '比較の詳細数値、端面状態と実際の割れの関係、試作・量産は未確認。' },
    ],
    figureIds: ['FIG-A-D01'],
    verificationNote: '架空のCAE比較メモ。実解析の画像・数値ではない。評価段階：E2（CAE評価）。',
    isSynthetic: true,
  },
  {
    id: 'A-D02', scope: 'project', projectId: 'PRJ-A',
    title: '一括曲げ／分割曲げの試作比較記録', type: 'trial_record',
    revision: 'demo-1', date: null, contentPath: `${base}A-D02.html`,
    sections: [
      { id: 'conditions', title: '比較条件', summary: '案件Aの前提で一括曲げと予備＋仕上げ曲げを比較した架空試作記録。' },
      { id: 'results', title: '結果', summary: '一括曲げの仕上げ形状ばらつきが相対的に大きく、分割曲げのばらつきが相対的に小さかったとの想定記録。' },
      { id: 'limits', title: '限界・未確認事項', summary: '試作数量、具体的公差、材料ロット変動、連続加工・量産は未確認。' },
    ],
    figureIds: ['FIG-A-D02'],
    verificationNote: '架空の試作比較記録。定性的記述のみで数値・統計は含まない。評価段階：E3（試作評価）。',
    isSynthetic: true,
  },
  {
    id: 'A-D03', scope: 'project', projectId: 'PRJ-A',
    title: '設計レビュー判断メモ（曲げ工程構成）', type: 'review_memo',
    revision: 'demo-1', date: null, contentPath: `${base}A-D03.html`,
    sections: [
      { id: 'risk', title: '懸念', summary: '重点品質である仕上げ形状のばらつき・局所変形を事前に懸念。中間形状が後工程に影響する可能性を検討。' },
      { id: 'decision', title: '判断', summary: '工程数増加より仕上げ形状の安定を優先し、予備＋仕上げ曲げを採用したという架空判断。' },
      { id: 'limits', title: '限界・未記録事項', summary: '設備工程数上限・量産条件は未記録。' },
    ],
    figureIds: [],
    verificationNote: '架空の設計レビューメモ。採用の記述は対策の有効性の実証を意味しない。評価段階：E1（設計検討）。',
    isSynthetic: true,
  },
  {
    id: 'A-D04', scope: 'project', projectId: 'PRJ-A',
    title: '切離し後の姿勢変化と採用対策メモ', type: 'observation_memo',
    revision: 'demo-1', date: null, contentPath: `${base}A-D04.html`,
    sections: [
      { id: 'phenomenon', title: '現象', summary: '切離し後に姿勢変化が顕在化した想定記録。' },
      { id: 'decision', title: '採用した対策', summary: '切離し時の支持方法変更を採用。' },
      { id: 'limits', title: '限界・未記録事項', summary: '比較した別案、採用理由の詳細、対策後の測定結果は未記録。残留状態は不明。' },
    ],
    figureIds: ['FIG-A-D04'],
    verificationNote: '架空の検討メモ。対策後の評価記録はない。評価段階：E1（設計検討）。',
    isSynthetic: true,
  },
  {
    id: 'B-D00', scope: 'project', projectId: 'PRJ-B',
    title: '案件B 設計要求・工程構成', type: 'design_requirements',
    revision: 'demo-1', date: null, contentPath: `${base}B-D00.html`,
    sections: [
      { id: 'background', title: '用途・目標形状・要求仕様', summary: 'ばね部で相手部品を押さえる保持用端子（架空）。保持部45°、段差1.2 mm、ばね部は基部と平行。ばね部形状・段差・搬送中の変形抑制・寸法ばらつきを要求する。' },
      { id: 'requirements', title: '設計要求', summary: '銅合金系、板厚0.30 mm、詳細材質未記録。ばね部形状・保持部位置・搬送時の変形抑制を重視。' },
      { id: 'stages', title: '工程構成', summary: 'B-S01パイロット穴・外形抜き〜B-S04切離しの4工程。' },
      { id: 'limits', title: '限界・未確認事項', summary: '生産速度・量産実績は未確認。' },
    ],
    figureIds: ['FIG-B-PRODUCT', 'FIG-B-TARGET', 'FIG-B-S01', 'FIG-B-S02', 'FIG-B-S03', 'FIG-B-S04'],
    verificationNote: '架空の設計要求資料。実在の製品・顧客要求ではない。',
    isSynthetic: true,
  },
  {
    id: 'B-D01', scope: 'project', projectId: 'PRJ-B',
    title: '曲げ角度・形状の試作比較記録', type: 'trial_record',
    revision: 'demo-1', date: null, contentPath: `${base}B-D01.html`,
    sections: [
      { id: 'phenomenon', title: '現象', summary: '第1曲げ後のばね部角度のずれ。スプリングバックは原因仮説であり原因確定ではない。後工程の最終形状にも影響し得ると考えた（仮説）。' },
      { id: 'comparison', title: '比較', summary: '曲げ形状・加工条件調整案と工程構成変更案を比較し、前者を試作で選択した想定。' },
      { id: 'limits', title: '限界・未確認事項', summary: '測定の詳細数値、長期の量産寸法ばらつきは未確認。' },
    ],
    figureIds: ['FIG-B-D01'],
    verificationNote: '架空の試作比較記録。測定数値は含まない。評価段階：E3（試作評価）。',
    isSynthetic: true,
  },
  {
    id: 'B-D02', scope: 'project', projectId: 'PRJ-B',
    title: '支持位置と干渉懸念のCAE比較記録', type: 'cae_memo',
    revision: 'demo-1', date: null, contentPath: `${base}B-D02.html`,
    sections: [
      { id: 'risk', title: '懸念', summary: '第2曲げ時の保持部変形・干渉を事前に懸念した。' },
      { id: 'comparison', title: '比較', summary: '支持位置変更案と従来支持案を比較し、一部CAE評価を行った想定。判断は保留。' },
      { id: 'limits', title: '限界・未確認事項', summary: '実際の干渉・試作は未確認。' },
    ],
    figureIds: ['FIG-B-D02'],
    verificationNote: '架空のCAE比較記録。実解析の画像・数値ではない。評価段階：E2（CAE評価）。',
    isSynthetic: true,
  },
  {
    id: 'K-D01', scope: 'knowledge',
    title: '曲げ加工の基礎・設計時の確認観点', type: 'textbook',
    revision: 'demo-1', date: null, contentPath: `${base}K-D01.html`,
    sections: [
      { id: 'p2', pageLabel: 'p.2', title: 'スプリングバック', summary: '除荷後の弾性回復に伴う角度・形状の変化。材料特性・板厚・曲げ形状が着目因子。' },
      { id: 'p3', pageLabel: 'p.3', title: '曲げ割れ', summary: '曲げ部の割れには引張変形、材料、形状、端面状態が関係し得る。' },
      { id: 'p4', pageLabel: 'p.4', title: '工程分割', summary: '工程分割は中間形状、変形配分、工程数のトレードオフを伴う。' },
    ],
    figureIds: ['FIG-K01', 'FIG-K02', 'FIG-K06'],
    verificationNote: '架空の模擬教材（未承認）。実在の教材の転記ではない。',
    isSynthetic: true,
  },
  {
    id: 'K-D02', scope: 'knowledge',
    title: '抜き加工の基礎・端面品質', type: 'textbook',
    revision: 'demo-1', date: null, contentPath: `${base}K-D02.html`,
    sections: [
      { id: 'p2', pageLabel: 'p.2', title: '打抜きクリアランス', summary: '打抜きクリアランスは端面形成に関わる工具間隙。' },
      { id: 'p3', pageLabel: 'p.3', title: 'バリ・端面状態', summary: 'バリや端面状態は後工程との関係を考慮する必要がある。' },
    ],
    figureIds: ['FIG-K03', 'FIG-K04'],
    verificationNote: '架空の模擬教材（未承認）。実在の教材の転記ではない。',
    isSynthetic: true,
  },
  {
    id: 'K-D03', scope: 'knowledge',
    title: '搬送・キャリア設計の基礎', type: 'textbook',
    revision: 'demo-1', date: null, contentPath: `${base}K-D03.html`,
    sections: [
      { id: 'p2', pageLabel: 'p.2', title: '保持・支持・切離し', summary: '搬送・切離しにおける保持や支持の状態は、拘束と変形に関係し得る。' },
    ],
    figureIds: ['FIG-K05'],
    verificationNote: '架空の模擬教材（未承認）。実在の教材の転記ではない。',
    isSynthetic: true,
  },
];
