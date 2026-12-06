import type {
  Guideline,
  KnowledgeAuthority,
  KnowledgeCategory,
  KnowledgeTopic,
  StageGuidelineLink,
  TopicIssueLink,
} from '../../domain/types';

/*
 * 基礎知識・設計指針（仕様書 7.7〜7.10）。
 * すべて架空・未承認の説明用データ。実際の教材・社内基準の転記ではない。
 * 数値の推奨条件は作らない。
 */

const ref = (evidenceId: string, sectionId: string) => ({ evidenceId, sectionId });

const principleAuthority = (scopeNote: string): KnowledgeAuthority => ({
  kind: 'principle', approval: 'demo_unapproved', revision: 'demo-1',
  effectiveDate: null, approvedBy: null, scopeNote, isSynthetic: true,
});

const guidelineAuthority = (scopeNote: string): KnowledgeAuthority => ({
  kind: 'recommended_guideline', approval: 'demo_unapproved', revision: 'demo-1',
  effectiveDate: null, approvedBy: null, scopeNote, isSynthetic: true,
});

export const categories: KnowledgeCategory[] = [
  { id: 'blanking', parentId: null, title: '抜き加工', summary: '打抜きによる穴・外形の形成と、端面の状態に関する知識。', order: 1, status: 'available' },
  { id: 'bending', parentId: null, title: '曲げ加工', summary: '曲げによる形状形成と、曲げで生じる現象・工程構成に関する知識。', order: 2, status: 'available' },
  { id: 'carrier', parentId: null, title: '搬送・キャリア', summary: 'ストリップの搬送、キャリアでの保持・支持、切離しに関する知識。', order: 3, status: 'available' },
  { id: 'material', parentId: null, title: '材料特性', summary: 'このデモでは未整備。分類が空であることは知識が存在しないことを意味しない。', order: 4, status: 'not_prepared' },
  { id: 'die-structure', parentId: null, title: '金型構造', summary: 'このデモでは未整備。分類が空であることは知識が存在しないことを意味しない。', order: 5, status: 'not_prepared' },
];

export const topics: KnowledgeTopic[] = [
  {
    id: 'K01', primaryCategoryId: 'bending', relatedCategoryIds: ['material'],
    title: 'スプリングバック',
    summary: '除荷後の弾性回復によって、曲げた角度・形状が変化する現象。',
    principle: '曲げ加工では、工具で負荷をかけている間に板材が塑性変形と弾性変形の両方を受ける。工具を離して除荷すると弾性変形分が回復し、曲げ角度や形状が負荷時から変化する。これをスプリングバックと呼ぶ。',
    factors: ['材料特性', '板厚', '曲げ形状'],
    scopeNote: '現象の概略説明であり、変化量の予測や補正量の決め方を示すものではない。',
    figureIds: ['FIG-K01'],
    relatedTopicIds: ['K02', 'K06'],
    operationTypes: ['bend'],
    tags: ['スプリングバック', '角度戻り', '弾性回復', '角度', '曲げ'],
    sourceRefs: [ref('K-D01', 'p2')],
    authority: principleAuthority('曲げ加工一般の概略説明（架空教材）。'),
    level: 'L2',
  },
  {
    id: 'K02', primaryCategoryId: 'bending', relatedCategoryIds: ['blanking'],
    title: '曲げ割れ',
    summary: '曲げ部の外側に生じる引張変形などにより、曲げ部に割れが生じる現象。',
    principle: '曲げ部の外側は引張変形を受ける。曲げ部の割れには、この引張変形に加え、材料、曲げ形状、曲げ部近傍の端面状態が関係し得る。',
    factors: ['引張変形', '材料', '曲げ形状', '端面状態'],
    scopeNote: '関係し得る因子の概略であり、原因は条件ごとに検証が必要。',
    figureIds: ['FIG-K02'],
    relatedTopicIds: ['K04', 'K01'],
    operationTypes: ['bend', 'blanking'],
    tags: ['曲げ割れ', '割れ', '引張', '曲げ部', '端面', '曲げ'],
    sourceRefs: [ref('K-D01', 'p3')],
    authority: principleAuthority('曲げ加工一般の概略説明（架空教材）。'),
    level: 'L2',
  },
  {
    id: 'K03', primaryCategoryId: 'blanking', relatedCategoryIds: [],
    title: '打抜きクリアランス',
    summary: 'パンチとダイの間の工具間隙。抜き端面の形成に関わる。',
    principle: '打抜きでは、パンチとダイの間の工具間隙（クリアランス）が、板材のせん断・破断の進み方に関わり、抜き端面の形成に影響する。',
    factors: ['板厚', '工具間隙', '材料'],
    scopeNote: '概略説明であり、推奨するクリアランスの数値は示さない。',
    figureIds: ['FIG-K03'],
    relatedTopicIds: ['K04'],
    operationTypes: ['piercing', 'blanking'],
    tags: ['打抜きクリアランス', 'クリアランス', '工具間隙', '端面', '抜き'],
    sourceRefs: [ref('K-D02', 'p2')],
    authority: principleAuthority('抜き加工一般の概略説明（架空教材）。'),
    level: 'L2',
  },
  {
    id: 'K04', primaryCategoryId: 'blanking', relatedCategoryIds: ['bending'],
    title: 'バリ・端面状態',
    summary: '抜きで生じるバリや端面状態は、後工程（曲げ等）との関係を考慮する必要がある。',
    principle: '抜き加工では端面にバリや破断面が形成される。バリの向きや端面の状態は、後工程で加工する部位との位置関係によって、後工程に影響し得る。',
    factors: ['バリの向き', '端面状態', '後加工部位との位置関係'],
    scopeNote: '概略説明。個別案件でのバリの実測・影響は各案件の記録で確認する。',
    figureIds: ['FIG-K04'],
    relatedTopicIds: ['K03', 'K02'],
    operationTypes: ['piercing', 'blanking', 'bend'],
    tags: ['バリ', '端面', '抜き端部', '後工程', '抜き'],
    sourceRefs: [ref('K-D02', 'p3')],
    authority: principleAuthority('抜き加工一般の概略説明（架空教材）。'),
    level: 'L2',
  },
  {
    id: 'K05', primaryCategoryId: 'carrier', relatedCategoryIds: ['bending'],
    title: 'キャリア保持・支持',
    summary: '搬送時や切離し時の保持・支持の状態は、拘束と変形に関係し得る。',
    principle: '順送加工では製品はキャリアで保持されながら搬送され、最後に切離される。搬送中・加工中・切離し時の保持や支持の状態は、製品の拘束状態を変え、変形や姿勢に関係し得る。',
    factors: ['搬送時の保持', '支持位置', '切離し時の拘束'],
    scopeNote: '概略説明。具体的な支持方法の適用可否は製品形状・工程条件ごとに判断する。',
    figureIds: ['FIG-K05'],
    relatedTopicIds: ['K06'],
    operationTypes: ['bend', 'cutoff', 'blanking'],
    tags: ['キャリア', '保持', '支持', '搬送', '切離し', '姿勢'],
    sourceRefs: [ref('K-D03', 'p2')],
    authority: principleAuthority('搬送・キャリア設計一般の概略説明（架空教材）。'),
    level: 'L2',
  },
  {
    id: 'K06', primaryCategoryId: 'bending', relatedCategoryIds: ['carrier'],
    title: '工程分割',
    summary: '曲げを複数工程に分けると、中間形状・変形配分・工程数のトレードオフが生じる。',
    principle: '最終形状まで一度に曲げるか、中間形状を経て複数工程で曲げるかにより、各工程での変形の配分が変わる。分割すれば工程数が増え、支持条件や後工程への影響も変わる。',
    factors: ['要求形状', '中間形状', '変形配分', '工程数', '支持条件'],
    scopeNote: '概略説明。分割曲げを常に推奨するものではない。',
    figureIds: ['FIG-K06'],
    relatedTopicIds: ['K01', 'K05'],
    operationTypes: ['bend'],
    tags: ['工程分割', '分割曲げ', '一括曲げ', '予備曲げ', '中間形状', '工程数', '曲げ'],
    sourceRefs: [ref('K-D01', 'p4')],
    authority: principleAuthority('曲げ加工一般の概略説明（架空教材）。'),
    level: 'L2',
  },
];

export const guidelines: Guideline[] = [
  {
    id: 'G01', topicIds: ['K01'],
    title: '材料特性・曲げ形状・角度補正の確認',
    checkPoint: '材料・形状・補正条件を確認し、加工後の角度測定や条件比較を検討する。',
    rationale: 'スプリングバックによる角度変化は材料特性・板厚・曲げ形状によって異なり得るため。',
    applicability: '曲げ工程（bend）。',
    limitations: '補正量を一律には決めない。数値の推奨条件は示さない。',
    checkMethods: ['加工後の角度測定', '条件比較（試作・解析）'],
    operationTypes: ['bend'],
    authority: guidelineAuthority('参考用の確認観点（架空・未承認）。'),
    sourceRefs: [ref('K-D01', 'p2')],
    tags: ['スプリングバック', '角度補正', '材料特性', '曲げ形状'],
  },
  {
    id: 'G02', topicIds: ['K02', 'K04'],
    title: '曲げ部近傍の端面状態・材料・曲げ形状の確認',
    checkPoint: '曲げ部と抜き端面の位置関係、材料条件、曲げ形状を確認し、必要に応じ試作観察や解析を検討する。',
    rationale: '曲げ部の割れには引張変形、材料、形状、端面状態が関係し得るため。',
    applicability: '曲げ工程（bend）、および曲げ部近傍の外形を形成する抜き工程（blanking）。',
    limitations: '原因は条件ごとに検証する。端面状態と割れの関係を一般に断定しない。',
    checkMethods: ['曲げ部と抜き端面の位置関係の確認', '試作観察', '解析'],
    operationTypes: ['bend', 'blanking'],
    authority: guidelineAuthority('参考用の確認観点（架空・未承認）。'),
    sourceRefs: [ref('K-D01', 'p3')],
    tags: ['曲げ割れ', '端面', '曲げ部', '材料'],
  },
  {
    id: 'G03', topicIds: ['K03'],
    title: '板厚・工具間隙・端面品質の確認',
    checkPoint: '板厚、工具間隙、端面品質を確認する。',
    rationale: '工具間隙は抜き端面の形成に関わるため。',
    applicability: '穴抜き・外形抜き工程（piercing / blanking）。',
    limitations: '材料や加工条件に応じて評価する。数値の推奨条件は示さない。',
    checkMethods: ['板厚と工具間隙の確認', '端面品質の観察'],
    operationTypes: ['piercing', 'blanking'],
    authority: guidelineAuthority('参考用の確認観点（架空・未承認）。'),
    sourceRefs: [ref('K-D02', 'p2')],
    tags: ['打抜きクリアランス', 'クリアランス', '工具間隙', '端面品質', '板厚'],
  },
  {
    id: 'G04', topicIds: ['K04', 'K02'],
    title: 'バリの向き・端面と後加工部位の関係確認',
    checkPoint: 'バリの向き、端面と後加工部位の位置関係を確認する。',
    rationale: 'バリや端面状態は、後工程で加工する部位との位置関係によって後工程に影響し得るため。',
    applicability: '穴抜き・外形抜き工程、および抜き端面の近くを加工する曲げ工程（piercing / blanking / bend）。',
    limitations: '個別案件でのバリの実測・影響は記録から確認する。記録がなければ不明として扱う。',
    checkMethods: ['バリの向きの確認', '端面と後加工部位の位置関係の確認'],
    operationTypes: ['piercing', 'blanking', 'bend'],
    authority: guidelineAuthority('参考用の確認観点（架空・未承認）。'),
    sourceRefs: [ref('K-D02', 'p3')],
    tags: ['バリ', '端面', '後加工', '後工程'],
  },
  {
    id: 'G05', topicIds: ['K05'],
    title: '搬送・支持位置・切離し後の姿勢確認',
    checkPoint: '搬送時の保持、支持位置、切離し後の姿勢を確認する。',
    rationale: '搬送・加工・切離し時の保持や支持の状態は、拘束と変形・姿勢に関係し得るため。',
    applicability: '曲げ・切離し・外形抜き工程（bend / cutoff / blanking）。',
    limitations: '具体的な支持方法の適用可否は製品形状・工程条件ごとに判断する。',
    checkMethods: ['搬送時の保持状態の確認', '支持位置の比較', '切離し後の姿勢確認'],
    operationTypes: ['bend', 'cutoff', 'blanking'],
    authority: guidelineAuthority('参考用の確認観点（架空・未承認）。'),
    sourceRefs: [ref('K-D03', 'p2')],
    tags: ['支持', '保持', '搬送', '切離し', '姿勢'],
  },
  {
    id: 'G06', topicIds: ['K06'],
    title: '一括／分割曲げの比較と後工程への影響確認',
    checkPoint: '一括曲げと分割曲げを、要求形状、支持条件、変形配分、許容工程数から比較する。',
    rationale: '工程分割は中間形状・変形配分・工程数のトレードオフを伴い、後工程にも影響し得るため。',
    applicability: '曲げ工程（bend）。',
    limitations: '分割曲げを常に推奨しない。比較のための観点であり、どちらを選ぶかは条件ごとに判断する。',
    checkMethods: ['要求形状と許容工程数の確認', '支持条件の比較', '中間形状が後工程に与える影響の確認'],
    operationTypes: ['bend'],
    authority: guidelineAuthority('参考用の確認観点（架空・未承認）。'),
    sourceRefs: [ref('K-D01', 'p4')],
    tags: ['工程分割', '一括曲げ', '分割曲げ', '工程数', '変形配分'],
  },
];

/** トピック ↔ 個別課題（手動定義。存在は因果の実証や指針適合を意味しない） */
export const topicIssueLinks: TopicIssueLink[] = [
  {
    topicId: 'K01', issueId: 'B-I01', relation: 'hypothesis',
    explanation: 'スプリングバックを原因仮説として参照し、角度調整を検討した。原因確定とはしていない。',
    sourceRefs: [ref('B-D01', 'phenomenon')],
  },
  {
    topicId: 'K02', issueId: 'A-I01', relation: 'design_consideration',
    explanation: '抜き端部が曲げ部割れに影響する可能性を事前に懸念した。',
    sourceRefs: [ref('A-D01', 'risk')],
  },
  {
    topicId: 'K04', issueId: 'A-I01', relation: 'related_phenomenon',
    explanation: '端面状態が仮説に関係する。バリの実測記録はない。',
    sourceRefs: [ref('A-D01', 'risk')],
  },
  {
    topicId: 'K05', issueId: 'A-I03', relation: 'design_consideration',
    explanation: '切離し時の支持方法を変更した。',
    sourceRefs: [ref('A-D04', 'decision')],
  },
  {
    topicId: 'K05', issueId: 'B-I02', relation: 'design_consideration',
    explanation: '第2曲げ時の支持位置と干渉の懸念を比較した（判断保留）。',
    sourceRefs: [ref('B-D02', 'comparison')],
  },
  {
    topicId: 'K06', issueId: 'A-I02', relation: 'evaluated_example',
    explanation: '一括曲げと予備＋仕上げ曲げ（工程分割）を比較試作で比較した。',
    sourceRefs: [ref('A-D02', 'results')],
  },
];

/** 工程 ↔ 指針の明示的な記録対応（7.8）。候補一覧（工程種別から生成）とは別に保持 */
export const stageGuidelineLinks: StageGuidelineLink[] = [
  {
    stageId: 'B-S02', guidelineId: 'G01', issueIds: ['B-I01'], relation: 'attention_record',
    explanation: '第1曲げ後のばね部角度ずれについて、曲げ形状・加工条件の調整を検討した記録。',
    sourceRefs: [ref('B-D01', 'comparison')],
  },
  {
    stageId: 'A-S02', guidelineId: 'G02', issueIds: ['A-I01'], relation: 'attention_record',
    explanation: '曲げ部近傍の抜き端部について、外形・端部処理を検討した記録（着目工程）。',
    sourceRefs: [ref('A-D01', 'comparison')],
  },
  {
    stageId: 'A-S03', guidelineId: 'G02', issueIds: ['A-I01'], relation: 'impact_reference',
    explanation: 'A-I01の影響先として参照。この工程で検討した記録ではない。',
    sourceRefs: [ref('A-D01', 'risk')],
  },
  {
    stageId: 'A-S04', guidelineId: 'G02', issueIds: ['A-I01'], relation: 'impact_reference',
    explanation: 'A-I01の影響先として参照。この工程で検討した記録ではない。',
    sourceRefs: [ref('A-D01', 'risk')],
  },
  {
    stageId: 'A-S02', guidelineId: 'G04', issueIds: ['A-I01'], relation: 'attention_record',
    explanation: '端面に関する関連記録。バリの評価を行ったとは断定しない（バリ実測の記録なし）。',
    sourceRefs: [ref('A-D01', 'risk')],
  },
  {
    stageId: 'A-S05', guidelineId: 'G05', issueIds: ['A-I03'], relation: 'attention_record',
    explanation: '切離し後の姿勢変化に対し、支持方法の変更を採用した記録。',
    sourceRefs: [ref('A-D04', 'decision')],
  },
  {
    stageId: 'B-S03', guidelineId: 'G05', issueIds: ['B-I02'], relation: 'attention_record',
    explanation: '第2曲げ時の支持位置を比較した記録（判断保留）。',
    sourceRefs: [ref('B-D02', 'comparison')],
  },
  {
    stageId: 'A-S03', guidelineId: 'G06', issueIds: ['A-I02'], relation: 'attention_record',
    explanation: '一括曲げと予備＋仕上げ曲げを比較した記録（着目工程）。',
    sourceRefs: [ref('A-D02', 'results')],
  },
  {
    stageId: 'A-S04', guidelineId: 'G06', issueIds: ['A-I02'], relation: 'impact_reference',
    explanation: 'A-I02の影響先として参照。この工程で検討した記録ではない。',
    sourceRefs: [ref('A-D03', 'risk')],
  },
];
