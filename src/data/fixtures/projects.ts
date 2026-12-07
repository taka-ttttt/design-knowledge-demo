import type { Condition, Part, Project, Stage } from '../../domain/types';

/*
 * 架空案件A/B（仕様書 7.2〜7.3）。
 * すべて説明用の架空設定であり、実在の製品・設計・実測ではない。
 * 仕様書に記載のない値は補わず、null + not_recorded とする。
 */

const ref = (evidenceId: string, sectionId: string) => ({ evidenceId, sectionId });

// ---------------- 案件A：小型接触端子 ----------------

const projectAConditions: Condition[] = [
  {
    id: 'A-C-SHAPE', key: 'product_shape', label: '製品形状', category: 'product',
    value: '基部と立上げ接触部を持つL字状端子', unit: null, state: 'confirmed', scope: 'project',
    sourceRefs: [ref('A-D00', 'requirements')], note: '',
  },
  {
    id: 'A-C-QUALITY', key: 'focus_quality', label: '重点品質', category: 'product',
    value: '曲げ角度、接触部位置、曲げ部の健全性', unit: null, state: 'confirmed', scope: 'project',
    sourceRefs: [ref('A-D00', 'requirements')], note: '',
  },
  {
    id: 'A-C-TOL', key: 'tolerance', label: '製品公差（具体値）', category: 'product',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [], note: '具体的な公差値は架空資料に記録されていない。',
  },
  {
    id: 'A-C-MAT', key: 'material', label: '材料系', category: 'material',
    value: 'りん青銅系', unit: null, state: 'confirmed', scope: 'project',
    sourceRefs: [ref('A-D00', 'requirements')], note: '仮想条件。',
  },
  {
    id: 'A-C-MATDETAIL', key: 'material_detail', label: '詳細材質・材料特性', category: 'material',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [], note: '材料系以外の詳細材質・材料特性の確認範囲は記録されていない。',
  },
  {
    id: 'A-C-THK', key: 'thickness', label: '板厚', category: 'material',
    value: 0.2, unit: 'mm', state: 'confirmed', scope: 'project',
    sourceRefs: [ref('A-D00', 'requirements')], note: '仮想条件。',
  },
  {
    id: 'A-C-CARRIER', key: 'carrier', label: 'キャリア保持', category: 'tooling',
    value: 'キャリア保持を維持し、切離しは後段に配置', unit: null, state: 'confirmed', scope: 'project',
    sourceRefs: [ref('A-D00', 'requirements')], note: '',
  },
  {
    id: 'A-C-STAGECOUNT', key: 'stage_count', label: '工程数', category: 'tooling',
    value: 5, unit: '工程', state: 'confirmed', scope: 'project',
    sourceRefs: [ref('A-D00', 'stages')], note: 'パイロット穴抜き〜切離しの5工程。',
  },
  {
    id: 'A-C-STAGELIMIT', key: 'stage_limit', label: '設備上の工程数上限', category: 'production',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [ref('A-D00', 'requirements')],
    note: '設備上の工程数に制約があったことは記録されているが、具体的な上限は未記録。',
  },
  {
    id: 'A-C-SPEED', key: 'speed', label: '生産速度', category: 'production',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [ref('A-D00', 'requirements')], note: '想定生産速度は未記録。',
  },
  {
    id: 'A-C-MASS', key: 'mass_production', label: '量産での確認', category: 'production',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [], note: '量産実績の記録はない（未確認）。量産実績の有無を推定しない。',
  },
];

const projectBConditions: Condition[] = [
  {
    id: 'B-C-SHAPE', key: 'product_shape', label: '製品形状', category: 'product',
    value: '基部と2箇所の曲げ部を持つ段付き端子', unit: null, state: 'confirmed', scope: 'project',
    sourceRefs: [ref('B-D00', 'requirements')], note: '',
  },
  {
    id: 'B-C-QUALITY', key: 'focus_quality', label: '重点品質', category: 'product',
    value: 'ばね部形状、保持部位置、搬送中の変形抑制', unit: null, state: 'confirmed', scope: 'project',
    sourceRefs: [ref('B-D00', 'requirements')], note: '',
  },
  {
    id: 'B-C-TOL', key: 'tolerance', label: '製品公差（具体値）', category: 'product',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [], note: '具体的な公差値は架空資料に記録されていない。',
  },
  {
    id: 'B-C-MAT', key: 'material', label: '材料系', category: 'material',
    value: '銅合金系', unit: null, state: 'confirmed', scope: 'project',
    sourceRefs: [ref('B-D00', 'requirements')], note: '仮想条件。',
  },
  {
    id: 'B-C-MATDETAIL', key: 'material_detail', label: '詳細材質・材料特性', category: 'material',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [ref('B-D00', 'requirements')], note: '詳細材質は未記録。',
  },
  {
    id: 'B-C-THK', key: 'thickness', label: '板厚', category: 'material',
    value: 0.3, unit: 'mm', state: 'confirmed', scope: 'project',
    sourceRefs: [ref('B-D00', 'requirements')], note: '仮想条件。',
  },
  {
    id: 'B-C-CARRIER', key: 'carrier', label: 'キャリア保持', category: 'tooling',
    value: 'キャリア保持', unit: null, state: 'confirmed', scope: 'project',
    sourceRefs: [ref('B-D00', 'requirements')], note: '',
  },
  {
    id: 'B-C-DIMVAR', key: 'dimension_variation', label: '最終形状の寸法ばらつき', category: 'product',
    value: '寸法ばらつきの低減を制約として重視', unit: null, state: 'confirmed', scope: 'project',
    sourceRefs: [ref('B-D00', 'requirements')], note: '目標値は未記録。',
  },
  {
    id: 'B-C-STAGECOUNT', key: 'stage_count', label: '工程数', category: 'tooling',
    value: 4, unit: '工程', state: 'confirmed', scope: 'project',
    sourceRefs: [ref('B-D00', 'stages')], note: 'パイロット穴・外形抜き〜切離しの4工程。',
  },
  {
    id: 'B-C-STAGELIMIT', key: 'stage_limit', label: '設備上の工程数上限', category: 'production',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [], note: '工程数上限の記録はない。',
  },
  {
    id: 'B-C-SPEED', key: 'speed', label: '生産速度', category: 'production',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [ref('B-D00', 'limits')], note: '生産速度は未確認。',
  },
  {
    id: 'B-C-MASS', key: 'mass_production', label: '量産での確認', category: 'production',
    value: null, unit: null, state: 'not_recorded', scope: 'project',
    sourceRefs: [ref('B-D00', 'limits')], note: '量産実績は未確認。',
  },
];

export const projects: Project[] = [
  {
    id: 'PRJ-A',
    code: 'A',
    title: '小型接触端子',
    productSummary: '基部と立上げ接触部を持つL字状端子。曲げ角度・接触部位置・曲げ部の健全性を重点品質とする。',
    mainOperations: '穴抜き・外形抜き・2段階曲げ（予備＋仕上げ）・切離し',
    focusQualities: ['曲げ角度', '接触部位置', '曲げ部の健全性'],
    verificationSummary: 'CAE（A-I01）・試作（A-I02）・設計検討のみ（A-I03）が混在。量産確認の記録なし。',
    figureIds: ['FIG-A-PRODUCT'],
    conditions: projectAConditions,
    policies: [
      {
        id: 'A-P01', kind: 'policy',
        statement: '抜き端部の影響と曲げの影響を分けて検討する',
        reason: '曲げ部の健全性を重点品質とし、曲げ部近傍の抜き端部が後工程の曲げに影響する可能性を考慮するため。',
        conditionIds: ['A-C-QUALITY', 'A-C-MAT', 'A-C-THK'],
        stageIds: ['A-S02', 'A-S03', 'A-S04'],
        riskIds: ['A-R01', 'A-R02'],
        sourceRefs: [ref('A-D00', 'requirements'), ref('A-D01', 'risk')],
      },
      {
        id: 'A-P02', kind: 'policy',
        statement: 'キャリア保持を維持し、切離しを後段に置く',
        reason: 'キャリア保持の維持を制約とするため。より詳しい理由の記述は記録されていない。',
        conditionIds: ['A-C-CARRIER'],
        stageIds: ['A-S05'],
        riskIds: ['A-R03'],
        sourceRefs: [ref('A-D00', 'requirements')],
      },
      {
        id: 'A-P03', kind: 'tradeoff',
        statement: '工程数の増加より仕上げ形状の安定を優先する（A-I02での判断）',
        reason: '重点品質である仕上げ形状の安定を優先したという架空レビュー記録による。設備上の工程数上限は未記録。',
        conditionIds: ['A-C-QUALITY', 'A-C-STAGELIMIT'],
        stageIds: ['A-S03', 'A-S04'],
        riskIds: ['A-R02'],
        sourceRefs: [ref('A-D03', 'decision')],
      },
    ],
    stageIds: ['A-S01', 'A-S02', 'A-S03', 'A-S04', 'A-S05'],
    projectRiskIds: [],
    isSynthetic: true,
  },
  {
    id: 'PRJ-B',
    code: 'B',
    title: '保持用ばね端子',
    productSummary: '基部と2箇所の曲げ部を持つ段付き端子。ばね部形状・保持部位置・搬送中の変形抑制を重点品質とする。',
    mainOperations: '穴抜き＋外形抜き・2箇所の曲げ・切離し',
    focusQualities: ['ばね部形状', '保持部位置', '搬送中の変形抑制'],
    verificationSummary: '試作（B-I01）・一部CAE（B-I02、判断保留）。量産確認の記録なし。',
    figureIds: ['FIG-B-PRODUCT'],
    conditions: projectBConditions,
    policies: [
      {
        id: 'B-P01', kind: 'policy',
        statement: '搬送時の支持を重視する',
        reason: '搬送中の変形抑制と保持部位置を重点品質とするため。',
        conditionIds: ['B-C-QUALITY', 'B-C-CARRIER'],
        stageIds: ['B-S03'],
        riskIds: ['B-R02'],
        sourceRefs: [ref('B-D00', 'requirements')],
      },
      {
        id: 'B-P02', kind: 'policy',
        statement: '複数曲げ部の形状変化を重視する',
        reason: 'ばね部形状と最終形状の寸法ばらつき低減を重視するため。',
        conditionIds: ['B-C-QUALITY', 'B-C-DIMVAR'],
        stageIds: ['B-S02', 'B-S03'],
        riskIds: ['B-R01', 'B-R02'],
        sourceRefs: [ref('B-D00', 'requirements')],
      },
    ],
    stageIds: ['B-S01', 'B-S02', 'B-S03', 'B-S04'],
    projectRiskIds: [],
    isSynthetic: true,
  },
];

export const stages: Stage[] = [
  // ---- A ----
  {
    id: 'A-S01', projectId: 'PRJ-A', order: 1, name: 'パイロット穴抜き', operationTypes: ['piercing'],
    purpose: '位置決め基準の形成',
    inputSummary: '帯状の素材（ストリップ）', outputSummary: 'キャリアにパイロット穴が形成されたストリップ',
    conditions: [],
    figureIds: ['FIG-A-S01'], partIds: ['A-CARRIER'],
    coverage: 'reviewed_no_concern',
    coverageNote: '架空レビューの記録対象範囲では懸念の記載なし。全観点の確認済みを意味しない。',
    coverageSourceRefs: [ref('A-D00', 'review')],
  },
  {
    id: 'A-S02', projectId: 'PRJ-A', order: 2, name: '外形抜き', operationTypes: ['blanking'],
    purpose: '端子輪郭の形成',
    inputSummary: 'パイロット穴付きストリップ', outputSummary: 'キャリアにつながった平板状の端子輪郭',
    conditions: [
      {
        id: 'A-S02-C-EDGE', key: 'edge_treatment', label: '曲げ部近傍の外形・端部処理', category: 'tooling',
        value: '案Bを採用（A-I01）', unit: null, state: 'confirmed', scope: 'stage',
        sourceRefs: [ref('A-D01', 'comparison')], note: '案の具体的な形状は資料に記載なし。',
      },
      {
        id: 'A-S02-C-CLEAR', key: 'clearance', label: '打抜きクリアランス', category: 'tooling',
        value: null, unit: null, state: 'not_recorded', scope: 'stage',
        sourceRefs: [], note: '工具間隙の記録はない。',
      },
    ],
    figureIds: ['FIG-A-S02'], partIds: ['A-EDGE', 'A-BEND', 'A-CARRIER'],
    coverage: 'risk_recorded', coverageNote: 'A-R01を着目・発生想定工程として記録。',
    coverageSourceRefs: [ref('A-D01', 'risk')],
  },
  {
    id: 'A-S03', projectId: 'PRJ-A', order: 3, name: '予備曲げ', operationTypes: ['bend'],
    purpose: '中間形状の形成',
    inputSummary: '平板状の端子輪郭', outputSummary: '接触部が中間角度まで曲げられた形状',
    conditions: [
      {
        id: 'A-S03-C-METHOD', key: 'bend_method', label: '曲げ方式', category: 'tooling',
        value: '予備＋仕上げの2段階曲げ（A-I02で採用）', unit: null, state: 'confirmed', scope: 'stage',
        sourceRefs: [ref('A-D03', 'decision')], note: '',
      },
      {
        id: 'A-S03-C-ANGLE', key: 'intermediate_angle', label: '中間曲げ角度', category: 'tooling',
        value: null, unit: null, state: 'not_recorded', scope: 'stage',
        sourceRefs: [], note: '中間形状の具体的な角度は記録されていない。図の角度は模式。',
      },
    ],
    figureIds: ['FIG-A-S03'], partIds: ['A-BEND', 'A-EDGE'],
    coverage: 'risk_recorded', coverageNote: 'A-R02を着目。A-R01の影響先。',
    coverageSourceRefs: [ref('A-D03', 'risk')],
  },
  {
    id: 'A-S04', projectId: 'PRJ-A', order: 4, name: '仕上げ曲げ', operationTypes: ['bend'],
    purpose: '最終角度・形状の形成',
    inputSummary: '中間形状', outputSummary: '最終角度まで曲げられたL字形状',
    conditions: [
      {
        id: 'A-S04-C-ANGLE', key: 'final_angle', label: '最終曲げ角度の公差', category: 'product',
        value: null, unit: null, state: 'not_recorded', scope: 'stage',
        sourceRefs: [], note: '具体的な公差は未記録。',
      },
    ],
    figureIds: ['FIG-A-S04'], partIds: ['A-BEND'],
    coverage: 'not_recorded',
    coverageNote: '当工程固有のリスク記録はない（未記録）。A-R01・A-R02の影響先として参照される。',
    coverageSourceRefs: [],
  },
  {
    id: 'A-S05', projectId: 'PRJ-A', order: 5, name: '切離し', operationTypes: ['cutoff'],
    purpose: 'キャリアから端子を分離',
    inputSummary: 'キャリアにつながったL字形状', outputSummary: '分離された端子',
    conditions: [
      {
        id: 'A-S05-C-SUPPORT', key: 'cutoff_support', label: '切離し時の支持方法', category: 'tooling',
        value: '支持方法を変更（A-I03で採用）', unit: null, state: 'confirmed', scope: 'stage',
        sourceRefs: [ref('A-D04', 'decision')], note: '変更後の具体的な支持方法の詳細は記録されていない。',
      },
    ],
    figureIds: ['FIG-A-S05'], partIds: ['A-CARRIER'],
    coverage: 'risk_recorded', coverageNote: 'A-R03を着目・発生想定工程として記録。',
    coverageSourceRefs: [ref('A-D04', 'phenomenon')],
  },
  // ---- B ----
  {
    id: 'B-S01', projectId: 'PRJ-B', order: 1, name: 'パイロット穴・外形抜き', operationTypes: ['piercing', 'blanking'],
    purpose: '輪郭形成・位置決め',
    inputSummary: '帯状の素材（ストリップ）', outputSummary: 'パイロット穴とキャリアにつながった平板状の端子輪郭',
    conditions: [],
    figureIds: ['FIG-B-S01'], partIds: [],
    coverage: 'not_recorded', coverageNote: '当工程固有のリスク記録はない（未記録）。懸念がなかったことを意味しない。',
    coverageSourceRefs: [],
  },
  {
    id: 'B-S02', projectId: 'PRJ-B', order: 2, name: '第1曲げ', operationTypes: ['bend'],
    purpose: 'ばね部の中間形状形成（先端側の曲げ線2を曲げる）',
    inputSummary: '平板状の端子輪郭', outputSummary: '先端側のばね部が曲げられ、保持部は平らな形状',
    conditions: [
      {
        id: 'B-S02-C-ORDER', key: 'bend_order', label: '曲げ順', category: 'tooling',
        value: '先端側（曲げ線2）→キャリア側（曲げ線1）', unit: null, state: 'confirmed', scope: 'stage',
        sourceRefs: [ref('B-D00', 'stages')], note: 'キャリアから遠い先端側から曲げる。',
      },
      {
        id: 'B-S02-C-ADJ', key: 'bend_adjustment', label: '曲げ形状・加工条件', category: 'tooling',
        value: '調整案を試作で選択（B-I01）', unit: null, state: 'confirmed', scope: 'stage',
        sourceRefs: [ref('B-D01', 'comparison')], note: '調整内容の具体値は記録されていない。',
      },
    ],
    figureIds: ['FIG-B-S02'], partIds: ['B-SPRING'],
    coverage: 'risk_recorded', coverageNote: 'B-R01を着目・発生想定工程として記録。',
    coverageSourceRefs: [ref('B-D01', 'phenomenon')],
  },
  {
    id: 'B-S03', projectId: 'PRJ-B', order: 3, name: '第2曲げ', operationTypes: ['bend'],
    purpose: '保持部形状の形成（キャリア側の曲げ線1を曲げる）',
    inputSummary: '先端側のばね部が曲げられた形状', outputSummary: '保持部が立ち上がり、ばね部が基部と平行になった段付きの最終形状',
    conditions: [
      {
        id: 'B-S03-C-SUPPORT', key: 'bend_support', label: '第2曲げ時の支持位置', category: 'tooling',
        value: '判断保留（支持位置変更案／従来支持案）', unit: null, state: 'assumed', scope: 'stage',
        sourceRefs: [ref('B-D02', 'comparison')], note: '採用する支持位置は決まっていない。',
      },
    ],
    figureIds: ['FIG-B-S03'], partIds: ['B-HOLD', 'B-SPRING'],
    coverage: 'risk_recorded', coverageNote: 'B-R02を着目。B-R01の影響先。',
    coverageSourceRefs: [ref('B-D02', 'risk')],
  },
  {
    id: 'B-S04', projectId: 'PRJ-B', order: 4, name: '切離し', operationTypes: ['cutoff'],
    purpose: '最終製品の分離',
    inputSummary: 'キャリアにつながった段付き形状', outputSummary: '分離された端子',
    conditions: [],
    figureIds: ['FIG-B-S04'], partIds: [],
    coverage: 'not_recorded', coverageNote: '当工程固有のリスク記録はない（未記録）。懸念がなかったことを意味しない。',
    coverageSourceRefs: [],
  },
];

export const parts: Part[] = [
  { id: 'A-EDGE', projectId: 'PRJ-A', label: '抜き端部', description: '外形抜きで形成される、曲げ部近傍の端部。' },
  { id: 'A-BEND', projectId: 'PRJ-A', label: '曲げ部', description: '基部と立上げ接触部の間の曲げ部。' },
  { id: 'A-CARRIER', projectId: 'PRJ-A', label: 'キャリア連結部', description: '端子とキャリアをつなぐ部位。切離し工程で分離する。' },
  { id: 'B-SPRING', projectId: 'PRJ-B', label: 'ばね部', description: '先端側の部位。第1曲げ（曲げ線2）で形成する。' },
  { id: 'B-HOLD', projectId: 'PRJ-B', label: '保持部', description: '基部とばね部の間の部位。第2曲げ（曲げ線1）で立ち上げて形成する。' },
];
