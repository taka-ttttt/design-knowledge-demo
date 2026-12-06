import type { Issue } from '../../domain/types';

/*
 * 代表5課題（仕様書 7.4〜7.5）。
 * 記載のない比較案・理由・評価結果は作らず、null / 空配列 + 明示文言で扱う。
 */

const ref = (evidenceId: string, sectionId: string) => ({ evidenceId, sectionId });

export const issues: Issue[] = [
  // ------------------------------------------------------------ A-I01
  {
    id: 'A-I01',
    projectId: 'PRJ-A',
    riskIds: ['A-R01'],
    title: '曲げ部近傍の外形・端部処理の選定',
    question: '抜き端部が曲げ部割れに影響する懸念に対し、曲げ部近傍の外形・端部処理を案A／案Bのどちらにするか。',
    importance: '曲げ部の健全性が重点品質であり、外形抜きで形成される抜き端部が後工程の曲げ部の近くに位置するため。',
    resultSummary: '架空CAE比較を経て案Bを採用した想定。端面状態と実際の割れの関係、試作・量産は未確認。',
    conditionIds: ['A-C-MAT', 'A-C-THK', 'A-C-QUALITY', 'A-S02-C-EDGE'],
    figureIds: ['FIG-A-D01'],
    hypotheses: [
      {
        id: 'A-I01-H1',
        statement: '外形抜きで形成される抜き端部の状態が、後工程の曲げで曲げ部割れに寄与する可能性がある。',
        status: 'unverified',
        basis: '設計段階での事前懸念。端面状態と実際の割れの関係は確認されていない。',
        sourceRefs: [ref('A-D01', 'risk')],
      },
    ],
    alternativesNote: '案A／案Bの具体的な形状・処理内容は資料に記載がない。',
    alternatives: [
      {
        id: 'A-I01-ALT-A', name: '案A（外形・端部処理の第1案）',
        intent: '曲げ部近傍の外形・端部処理により、抜き端部の影響を抑える',
        pros: [], cons: [],
        outcome: 'rejected', evaluationIds: ['A-I01-EV1'],
        decisionReason: null,
        sourceRefs: [ref('A-D01', 'comparison')],
      },
      {
        id: 'A-I01-ALT-B', name: '案B（外形・端部処理の第2案）',
        intent: '曲げ部近傍の外形・端部処理により、抜き端部の影響を抑える',
        pros: [], cons: [],
        outcome: 'adopted', evaluationIds: ['A-I01-EV1'],
        decisionReason: '架空CAE比較の記録を踏まえて採用した想定。比較の詳細と採用理由の詳しい記述は資料にない。',
        sourceRefs: [ref('A-D01', 'comparison')],
      },
    ],
    evaluations: [
      {
        id: 'A-I01-EV1', alternativeIds: ['A-I01-ALT-A', 'A-I01-ALT-B'],
        method: 'CAE比較（架空）',
        conditions: '案件Aの前提（りん青銅系・板厚0.20 mm）。解析条件の詳細は未記録。',
        result: '案A／案Bを比較した架空CAE検討の記録がある。比較の詳細数値は記録されていない。',
        limits: '比較の詳細数値、端面状態と実際の割れの関係、試作・量産は未確認。',
        evidenceStage: 'E2',
        sourceRefs: [ref('A-D01', 'comparison'), ref('A-D01', 'limits')],
      },
    ],
    events: [
      { id: 'A-I01-E1', order: 1, date: null, kind: 'concern', summary: '抜き端部が曲げ部割れに影響する可能性を事前に懸念', sourceRefs: [ref('A-D01', 'risk')] },
      { id: 'A-I01-E2', order: 2, date: null, kind: 'cae', summary: '外形・端部処理の案A／案BをCAEで比較（架空）', sourceRefs: [ref('A-D01', 'comparison')] },
      { id: 'A-I01-E3', order: 3, date: null, kind: 'decision', summary: '案Bを採用した想定記録', sourceRefs: [ref('A-D01', 'comparison')] },
    ],
    decisions: [
      {
        id: 'A-I01-D1', alternativeId: 'A-I01-ALT-B', outcome: 'adopted',
        reason: '架空CAE比較の記録を踏まえて案Bを採用した想定。詳しい判断理由は記録されていない。',
        prioritized: ['曲げ部の健全性'],
        basisEvaluationIds: ['A-I01-EV1'],
        sourceRefs: [ref('A-D01', 'comparison')], date: null,
      },
    ],
    applicability: '案件Aの条件（りん青銅系・板厚0.20 mm、曲げ部近傍に抜き端部が位置する形状）で検討された判断。',
    unknowns: ['CAE比較の詳細数値・解析条件', '端面状態と実際の割れの関係', '試作での確認', '量産での確認', 'バリの実測'],
    nextChecks: ['自設計での曲げ部と抜き端部の位置関係を確認する', '端面状態（バリの向き等）を確認する方法を検討する', '必要に応じ試作で曲げ部を観察する'],
    reuseChecks: [
      { conditionKey: 'material', check: '材料系が異なる場合、曲げ部割れへの影響は改めて検証が必要。' },
      { conditionKey: 'thickness', check: '板厚が異なる場合、抜き端部と曲げ部の関係は改めて検討する。' },
      { conditionKey: 'product_shape', check: '曲げ部と抜き端部の位置関係が同様かを確認する。' },
    ],
    tags: ['曲げ割れ', '抜き端部', '端面', '曲げ部', '外形抜き', 'CAE', '事前懸念'],
  },

  // ------------------------------------------------------------ A-I02（主デモシナリオ）
  {
    id: 'A-I02',
    projectId: 'PRJ-A',
    riskIds: ['A-R02'],
    title: '予備曲げ工程を設けるか（一括曲げ／予備＋仕上げ曲げ）',
    question: '仕上げ形状のばらつき・局所変形の懸念に対し、一括曲げとするか、予備曲げ＋仕上げ曲げに工程を分割するか。',
    importance: '曲げ角度・接触部位置が重点品質であり、仕上げ形状のばらつきが製品要求に直結するため。',
    resultSummary: '予備＋仕上げ曲げ（工程分割）を採用した想定。試作で比較したが、材料ロット変動・連続加工・量産は未確認。',
    conditionIds: ['A-C-MAT', 'A-C-THK', 'A-C-QUALITY', 'A-C-CARRIER', 'A-C-STAGELIMIT'],
    figureIds: ['FIG-A-D02'],
    hypotheses: [
      {
        id: 'A-I02-H1',
        statement: '一括曲げでは変形が特定部位（曲げ部）に集中する可能性がある。',
        status: 'unverified',
        basis: '仮説のまま。実際の原因は断定していない。',
        sourceRefs: [ref('A-D03', 'risk')],
      },
    ],
    alternativesNote: null,
    alternatives: [
      {
        id: 'A-I02-ALT-1', name: '案1：一括曲げ',
        intent: '1工程で最終形状まで曲げる',
        pros: ['工程数が少ない'],
        cons: ['曲げ部の局所変形への懸念が残る', '架空の比較試作で、確認対象の形状ばらつきが相対的に大きかった'],
        outcome: 'rejected', evaluationIds: ['A-I02-EV1'],
        decisionReason: '重点品質である仕上げ形状の安定を優先したため不採用（架空レビュー記録）。',
        sourceRefs: [ref('A-D02', 'results'), ref('A-D03', 'decision')],
      },
      {
        id: 'A-I02-ALT-2', name: '案2：予備＋仕上げ曲げ',
        intent: '中間形状を経て2工程で最終形状まで曲げ、変形を配分する',
        pros: ['架空の比較試作で、形状ばらつきが相対的に小さかった'],
        cons: ['工程数が増える'],
        outcome: 'adopted', evaluationIds: ['A-I02-EV1'],
        decisionReason: '工程数の増加より、重点品質である仕上げ形状の安定を優先した（架空レビュー記録）。',
        sourceRefs: [ref('A-D02', 'results'), ref('A-D03', 'decision')],
      },
    ],
    evaluations: [
      {
        id: 'A-I02-EV1', alternativeIds: ['A-I02-ALT-1', 'A-I02-ALT-2'],
        method: '比較試作（架空）',
        conditions: '案件Aの前提で一括曲げと予備＋仕上げ曲げを比較。試作数量・具体的公差は未記録。',
        result: '一括曲げの仕上げ形状ばらつきが相対的に大きく、分割曲げのばらつきが相対的に小さかったとの想定記録（定性的記述のみ。数値・統計的有意差はない）。',
        limits: '試作数量、具体的公差、材料ロット変動、連続加工・量産は未確認。',
        evidenceStage: 'E3',
        sourceRefs: [ref('A-D02', 'results'), ref('A-D02', 'limits')],
      },
    ],
    events: [
      { id: 'A-I02-E1', order: 1, date: null, kind: 'concern', summary: '仕上げ形状のばらつき・局所変形を事前に懸念。中間形状が後工程に影響する可能性を検討', sourceRefs: [ref('A-D03', 'risk')] },
      { id: 'A-I02-E2', order: 2, date: null, kind: 'trial', summary: '一括曲げと予備＋仕上げ曲げを比較試作（架空）', sourceRefs: [ref('A-D02', 'conditions'), ref('A-D02', 'results')] },
      { id: 'A-I02-E3', order: 3, date: null, kind: 'design_review', summary: '設計レビューで予備＋仕上げ曲げの採用を判断（架空）', sourceRefs: [ref('A-D03', 'decision')] },
    ],
    decisions: [
      {
        id: 'A-I02-D1', alternativeId: 'A-I02-ALT-2', outcome: 'adopted',
        reason: '工程数の増加より、重点品質である仕上げ形状の安定を優先した（架空レビュー記録）。',
        prioritized: ['仕上げ形状の安定（曲げ角度・接触部位置）'],
        basisEvaluationIds: ['A-I02-EV1'],
        sourceRefs: [ref('A-D03', 'decision')], date: null,
      },
    ],
    applicability: '案件Aの条件（りん青銅系・板厚0.20 mm、L字状端子、キャリア保持）での判断。設備の工程数上限は未記録。',
    unknowns: ['試作数量', '具体的公差', '設備上の工程数上限', '量産条件', '材料ロット変動', '連続加工での挙動'],
    nextChecks: ['板厚・材料特性を確認する', '曲げ部形状を確認する', '支持条件を確認する', '許容工程数を確認する', '過去案をそのまま採用せず、自設計の条件で比較する'],
    reuseChecks: [
      { conditionKey: 'thickness', check: '板厚が異なる場合、変形配分と形状ばらつきの傾向は改めて確認する。' },
      { conditionKey: 'material', check: '材料特性が異なる場合、一括／分割曲げの比較結果をそのまま使わない。' },
      { conditionKey: 'stage_limit', check: '許容工程数（設備上限）を確認する。分割曲げは工程数が増える。' },
      { conditionKey: 'product_shape', check: '曲げ部形状・支持条件が同様かを確認する。' },
    ],
    tags: ['ばらつき', '仕上げ形状', '局所変形', '工程分割', '予備曲げ', '仕上げ曲げ', '一括曲げ', '試作', '事前懸念'],
  },

  // ------------------------------------------------------------ A-I03
  {
    id: 'A-I03',
    projectId: 'PRJ-A',
    riskIds: ['A-R03'],
    title: '切離し時の支持方法の変更',
    question: '切離し後に顕在化した端子の姿勢変化に対し、どのような対策をとるか。',
    importance: '接触部位置が重点品質であり、切離し後の姿勢変化は最終製品に影響し得るため。',
    resultSummary: '切離し時の支持方法変更を採用。比較した別案・採用理由の詳細・対策後の測定記録はなく、残留状態は不明。',
    conditionIds: ['A-C-CARRIER', 'A-S05-C-SUPPORT'],
    figureIds: ['FIG-A-D04'],
    hypotheses: [],
    alternativesNote: '比較した別案は記録されていない。',
    alternatives: [
      {
        id: 'A-I03-ALT-1', name: '切離し時の支持方法変更',
        intent: '切離し時の端子の支持方法を変更し、姿勢変化を抑える',
        pros: [], cons: [],
        outcome: 'adopted', evaluationIds: ['A-I03-EV1'],
        decisionReason: null,
        sourceRefs: [ref('A-D04', 'decision')],
      },
    ],
    evaluations: [
      {
        id: 'A-I03-EV1', alternativeIds: ['A-I03-ALT-1'],
        method: '検討メモ（設計検討）',
        conditions: '案件Aの切離し工程。現象の発生条件の詳細は未記録。',
        result: '姿勢変化の現象と、支持方法変更の採用が記録されている。対策の効果を示す記録はない。',
        limits: '比較した別案、採用理由の詳細、対策後の測定結果は未記録。',
        evidenceStage: 'E1',
        sourceRefs: [ref('A-D04', 'phenomenon'), ref('A-D04', 'decision'), ref('A-D04', 'limits')],
      },
    ],
    events: [
      { id: 'A-I03-E1', order: 1, date: null, kind: 'observation', summary: '切離し後に端子の姿勢変化が顕在化（想定記録）', sourceRefs: [ref('A-D04', 'phenomenon')] },
      { id: 'A-I03-E2', order: 2, date: null, kind: 'decision', summary: '切離し時の支持方法変更を採用', sourceRefs: [ref('A-D04', 'decision')] },
    ],
    decisions: [
      {
        id: 'A-I03-D1', alternativeId: 'A-I03-ALT-1', outcome: 'adopted',
        reason: null,
        prioritized: [],
        basisEvaluationIds: [],
        sourceRefs: [ref('A-D04', 'decision')], date: null,
      },
    ],
    applicability: '案件Aの切離し工程での記録。発生条件・支持方法の詳細が未記録のため、適用範囲は判断できない。',
    unknowns: ['姿勢変化の原因', '比較した別案', '採用理由の詳細', '対策後の測定結果', '残留状態'],
    nextChecks: ['自設計で切離し後の姿勢を確認する方法を検討する', '支持位置・支持方法の候補を比較する'],
    reuseChecks: [
      { conditionKey: 'product_shape', check: '製品形状・重心位置が異なる場合、姿勢変化の傾向は異なり得る。' },
      { conditionKey: 'carrier', check: 'キャリア保持・切離し位置の条件を確認する。' },
    ],
    tags: ['切離し', '姿勢変化', '姿勢', '支持', 'キャリア', '顕在化'],
  },

  // ------------------------------------------------------------ B-I01
  {
    id: 'B-I01',
    projectId: 'PRJ-B',
    riskIds: ['B-R01'],
    title: 'ばね部角度ずれへの対策（曲げ形状・加工条件の調整）',
    question: '第1曲げ後のばね部角度のずれに対し、曲げ形状・加工条件の調整と工程構成の変更のどちらで対応するか。',
    importance: 'ばね部形状が重点品質であり、角度のずれが後工程の第2曲げ後の最終形状にも影響し得るため。',
    resultSummary: '曲げ形状・加工条件の調整案を試作で選択した想定。長期の量産寸法ばらつきは未確認。',
    conditionIds: ['B-C-MAT', 'B-C-MATDETAIL', 'B-C-THK', 'B-C-QUALITY', 'B-S02-C-ADJ'],
    figureIds: ['FIG-B-D01'],
    hypotheses: [
      {
        id: 'B-I01-H1',
        statement: 'スプリングバック（除荷後の弾性回復）が、ばね部角度のずれの原因である可能性がある。',
        status: 'unverified',
        basis: '原因仮説として検討。原因は確定していない。',
        sourceRefs: [ref('B-D01', 'phenomenon')],
      },
    ],
    alternativesNote: null,
    alternatives: [
      {
        id: 'B-I01-ALT-1', name: '案1：曲げ形状・加工条件の調整',
        intent: '工程構成を変えずに、曲げ形状・加工条件を調整して角度のずれを抑える',
        pros: [], cons: [],
        outcome: 'adopted', evaluationIds: ['B-I01-EV1'],
        decisionReason: '試作で選択した想定記録。選択理由の詳しい記述はない。',
        sourceRefs: [ref('B-D01', 'comparison')],
      },
      {
        id: 'B-I01-ALT-2', name: '案2：工程構成の変更',
        intent: '工程構成を変更して角度のずれに対応する',
        pros: [], cons: [],
        outcome: 'rejected', evaluationIds: [],
        decisionReason: null,
        sourceRefs: [ref('B-D01', 'comparison')],
      },
    ],
    evaluations: [
      {
        id: 'B-I01-EV1', alternativeIds: ['B-I01-ALT-1'],
        method: '試作測定（架空）',
        conditions: '案件Bの前提（銅合金系・板厚0.30 mm、詳細材質未記録）。測定条件の詳細は未記録。',
        result: '試作で曲げ形状・加工条件の調整案を選択した想定記録。測定の詳細数値は記録されていない。',
        limits: '測定の詳細数値、長期の量産寸法ばらつきは未確認。工程構成変更案の評価方法は記録なし。',
        evidenceStage: 'E3',
        sourceRefs: [ref('B-D01', 'comparison'), ref('B-D01', 'limits')],
      },
    ],
    events: [
      { id: 'B-I01-E1', order: 1, date: null, kind: 'observation', summary: '第1曲げ後のばね部角度のずれが顕在化。スプリングバックを原因仮説として検討', sourceRefs: [ref('B-D01', 'phenomenon')] },
      { id: 'B-I01-E2', order: 2, date: null, kind: 'trial', summary: '調整案と工程構成変更案を比較し、調整案を試作で選択（架空）', sourceRefs: [ref('B-D01', 'comparison')] },
    ],
    decisions: [
      {
        id: 'B-I01-D1', alternativeId: 'B-I01-ALT-1', outcome: 'adopted',
        reason: '試作で調整案を選択した想定記録。工程構成変更案の不採用理由の詳細は記録されていない。',
        prioritized: ['ばね部形状'],
        basisEvaluationIds: ['B-I01-EV1'],
        sourceRefs: [ref('B-D01', 'comparison')], date: null,
      },
    ],
    applicability: '案件Bの条件（銅合金系・板厚0.30 mm、詳細材質未記録、段付き端子のばね部）での判断。',
    unknowns: ['角度ずれの原因（スプリングバックは仮説）', '測定の詳細数値', '調整内容の具体値', '工程構成変更案の評価', '長期の量産寸法ばらつき'],
    nextChecks: ['材料特性・板厚・曲げ形状を確認する', '加工後の角度測定や条件比較を検討する', '補正量を一律に決めない'],
    reuseChecks: [
      { conditionKey: 'material', check: '材料系・詳細材質が異なる場合、角度ずれの傾向は異なり得る。' },
      { conditionKey: 'material_detail', check: '案件Bは詳細材質が未記録。材料特性を確認してから参照する。' },
      { conditionKey: 'thickness', check: '板厚が異なる場合、角度補正の考え方は改めて検討する。' },
    ],
    tags: ['スプリングバック', '角度ずれ', 'ばね部', '第1曲げ', '試作', '顕在化'],
  },

  // ------------------------------------------------------------ B-I02
  {
    id: 'B-I02',
    projectId: 'PRJ-B',
    riskIds: ['B-R02'],
    title: '第2曲げ時の支持位置（支持位置変更案／従来支持案）',
    question: '第2曲げ時の保持部の変形・干渉の懸念に対し、支持位置を変更するか、従来の支持のままとするか。',
    importance: '保持部位置と搬送中の変形抑制が重点品質であるため。',
    resultSummary: '支持位置変更案と従来支持案を比較し一部CAE評価を行った想定。判断は保留。実際の干渉・試作は未確認。',
    conditionIds: ['B-C-QUALITY', 'B-C-CARRIER', 'B-S03-C-SUPPORT'],
    figureIds: ['FIG-B-D02'],
    hypotheses: [],
    alternativesNote: null,
    alternatives: [
      {
        id: 'B-I02-ALT-1', name: '案1：支持位置変更',
        intent: '第2曲げ時の支持位置を変更し、保持部の変形・干渉を抑える',
        pros: [], cons: [],
        outcome: 'on_hold', evaluationIds: ['B-I02-EV1'],
        decisionReason: null,
        sourceRefs: [ref('B-D02', 'comparison')],
      },
      {
        id: 'B-I02-ALT-2', name: '案2：従来支持',
        intent: '従来の支持位置を維持する',
        pros: [], cons: [],
        outcome: 'on_hold', evaluationIds: ['B-I02-EV1'],
        decisionReason: null,
        sourceRefs: [ref('B-D02', 'comparison')],
      },
    ],
    evaluations: [
      {
        id: 'B-I02-EV1', alternativeIds: ['B-I02-ALT-1', 'B-I02-ALT-2'],
        method: '一部CAE評価（架空）',
        conditions: '案件Bの第2曲げ。解析条件・評価範囲の詳細は未記録。',
        result: '2案について一部CAE評価を行った想定。どちらが有利かの結論は記録されていない。',
        limits: '実際の干渉・試作は未確認。',
        evidenceStage: 'E2',
        sourceRefs: [ref('B-D02', 'comparison'), ref('B-D02', 'limits')],
      },
    ],
    events: [
      { id: 'B-I02-E1', order: 1, date: null, kind: 'concern', summary: '第2曲げ時の保持部の変形・干渉を事前に懸念', sourceRefs: [ref('B-D02', 'risk')] },
      { id: 'B-I02-E2', order: 2, date: null, kind: 'cae', summary: '支持位置変更案と従来支持案の一部をCAEで評価（架空）', sourceRefs: [ref('B-D02', 'comparison')] },
      { id: 'B-I02-E3', order: 3, date: null, kind: 'decision', summary: '判断保留', sourceRefs: [ref('B-D02', 'comparison')] },
    ],
    decisions: [
      {
        id: 'B-I02-D1', alternativeId: null, outcome: 'on_hold',
        reason: null,
        prioritized: [],
        basisEvaluationIds: ['B-I02-EV1'],
        sourceRefs: [ref('B-D02', 'comparison')], date: null,
      },
    ],
    applicability: '案件Bの第2曲げ（保持部形成）での検討。判断保留のため、どちらの案も実績として参照できない。',
    unknowns: ['保留理由の詳細', 'CAEの解析条件・結果の詳細', '実際の干渉の有無', '試作での確認'],
    nextChecks: ['搬送時の保持・支持位置を確認する', '曲げ時の干渉の有無を確認する方法（試作・解析）を検討する'],
    reuseChecks: [
      { conditionKey: 'product_shape', check: '保持部の形状・位置が異なる場合、支持位置の比較は改めて行う。' },
      { conditionKey: 'carrier', check: 'キャリア保持の方式・支持位置の条件を確認する。' },
    ],
    tags: ['支持', '保持', '保持部', '干渉', '変形', '第2曲げ', 'CAE', '判断保留', '事前懸念'],
  },
];
