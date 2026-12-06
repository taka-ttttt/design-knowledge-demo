import type {
  Approval,
  Certainty,
  ConditionCategory,
  ConditionState,
  Coverage,
  EvidenceDocType,
  EvidenceStage,
  HypothesisStatus,
  IssueEvent,
  KnowledgeKind,
  OperationType,
  Outcome,
  Progress,
  Recognition,
  ResidualState,
  StageGuidelineLink,
  TopicIssueLink,
} from './types';

/* 表示用ラベル。状態は色だけでなく必ずこの文言で示す。 */

export const conditionStateLabel: Record<ConditionState, string> = {
  confirmed: '記録あり',
  assumed: '仮定',
  not_recorded: '未記録',
  not_applicable: '対象外',
};

export const conditionCategoryLabel: Record<ConditionCategory, string> = {
  product: '製品要求',
  material: '材料条件',
  production: '生産条件',
  tooling: '工程・金型条件',
};

export const coverageLabel: Record<Coverage, string> = {
  risk_recorded: 'リスク記録あり',
  reviewed_no_concern: '確認記録あり・懸念なし',
  not_recorded: '固有リスク未記録',
  not_applicable: '対象外',
};

export const recognitionLabel: Record<Recognition, string> = {
  anticipated: '事前懸念',
  observed: '顕在化',
  unknown: '認識契機不明',
};

export const progressLabel: Record<Progress, string> = {
  not_started: '未検討',
  in_review: '検討中',
  decision_made: '対策決定',
  on_hold: '判断保留',
};

export const residualLabel: Record<ResidualState, string> = {
  not_verified: '未確認',
  concern_remains: '懸念残存',
  acceptable_within_conditions: '記録条件内で許容確認',
  unknown: '不明',
};

export const evidenceStageLabel: Record<EvidenceStage, string> = {
  E0: '根拠未確認',
  E1: '設計検討',
  E2: 'CAE評価',
  E3: '試作評価',
  E4: '量産確認',
};

export const certaintyLabel: Record<Certainty, string> = {
  hypothesis: '仮説',
  supported_in_recorded_conditions: '記録条件内で裏付けあり',
  unknown: '不明',
};

export const outcomeLabel: Record<Outcome, string> = {
  adopted: '採用',
  rejected: '不採用',
  on_hold: '保留',
  not_recorded: '採否未記録',
};

export const hypothesisStatusLabel: Record<HypothesisStatus, string> = {
  unverified: '未検証（仮説）',
  supported_in_recorded_conditions: '記録条件内で裏付けあり',
  rejected: '否定',
  unknown: '不明',
};

export const operationTypeLabel: Record<OperationType, string> = {
  piercing: '穴抜き',
  blanking: '外形抜き',
  bend: '曲げ',
  cutoff: '切離し',
};

export const knowledgeKindLabel: Record<KnowledgeKind, string> = {
  principle: '原理・教材',
  formal_standard: '正式基準',
  recommended_guideline: '推奨設計指針（参考）',
  heuristic: '経験則',
};

export const approvalLabel: Record<Approval, string> = {
  demo_unapproved: '架空・未承認',
  draft: '草案',
  reviewed: 'レビュー済み',
  approved: '承認済み',
  unknown: '不明',
};

export const evidenceDocTypeLabel: Record<EvidenceDocType, string> = {
  design_requirements: '設計要求資料',
  cae_memo: 'CAE比較メモ',
  trial_record: '試作比較記録',
  review_memo: '設計レビューメモ',
  observation_memo: '検討メモ',
  textbook: '模擬教材',
};

export const eventKindLabel: Record<IssueEvent['kind'], string> = {
  concern: '事前懸念',
  observation: '顕在化',
  design_review: '設計レビュー',
  cae: 'CAE',
  trial: '試作',
  decision: '判断',
};

export const topicIssueRelationLabel: Record<TopicIssueLink['relation'], string> = {
  hypothesis: '原因仮説として参照',
  design_consideration: '設計上の考慮',
  related_phenomenon: '関連する現象',
  evaluated_example: '比較・評価の事例',
};

export const stageGuidelineRelationLabel: Record<StageGuidelineLink['relation'], string> = {
  attention_record: '関連する検討記録あり（着目工程）',
  impact_reference: '影響先としての参照（自工程の検討ではない）',
  not_applicable_recorded: '対象外（記録あり）',
};

export const impactRelationLabel = {
  downstream: '後工程へ影響',
  upstream: '前工程へ影響',
  cross_stage: '工程横断',
} as const;
