/**
 * ドメイン型定義（仕様書 第8章）。
 * 未記録値は null と状態で保持し、UI で「未記録」等に変換する。
 * 空配列は「関連記録がない」ことを意味し、検証済み・安全を意味しない。
 */

// ---- 列挙値（8.2 / 8.2.1） ----
export type ConditionState = 'confirmed' | 'assumed' | 'not_recorded' | 'not_applicable';
export type Coverage = 'risk_recorded' | 'reviewed_no_concern' | 'not_recorded' | 'not_applicable';
export type Recognition = 'anticipated' | 'observed' | 'unknown';
export type Progress = 'not_started' | 'in_review' | 'decision_made' | 'on_hold';
export type ResidualState = 'not_verified' | 'concern_remains' | 'acceptable_within_conditions' | 'unknown';
export type EvidenceStage = 'E0' | 'E1' | 'E2' | 'E3' | 'E4';
export type Certainty = 'hypothesis' | 'supported_in_recorded_conditions' | 'unknown';
export type Outcome = 'adopted' | 'rejected' | 'on_hold' | 'not_recorded';
export type OperationType = 'piercing' | 'blanking' | 'bend' | 'cutoff';
export type KnowledgeKind = 'principle' | 'formal_standard' | 'recommended_guideline' | 'heuristic';
export type Approval = 'demo_unapproved' | 'draft' | 'reviewed' | 'approved' | 'unknown';
export type HypothesisStatus = 'unverified' | 'supported_in_recorded_conditions' | 'rejected' | 'unknown';

/** 設計前提の分類（4.3） */
export type ConditionCategory = 'product' | 'material' | 'production' | 'tooling';

// ---- 参照 ----
export interface EvidenceRef {
  evidenceId: string;
  sectionId: string;
  figureId?: string;
  partId?: string;
}

// ---- 案件側 ----
export interface Condition {
  id: string;
  /** 案件間比較に使う共通キー（例: material, thickness） */
  key: string;
  label: string;
  category: ConditionCategory;
  value: string | number | null;
  unit: string | null;
  state: ConditionState;
  scope: 'project' | 'stage' | 'issue';
  sourceRefs: EvidenceRef[];
  note: string;
}

export interface Policy {
  id: string;
  statement: string;
  reason: string;
  /** 方針が設計方針そのものか、個別判断から得たトレードオフか */
  kind: 'policy' | 'tradeoff';
  conditionIds: string[];
  stageIds: string[];
  riskIds: string[];
  sourceRefs: EvidenceRef[];
}

/** 目標形状の代表寸法・特徴（架空。公差は含まない） */
export interface ShapeFeature {
  label: string;
  value: string;
  partId?: string;
  note?: string;
}

/** 要求仕様のポイント：何を狙い、なぜそれが製品機能にとって重要か */
export interface Requirement {
  id: string;
  item: string;
  target: string;
  why: string;
  partIds: string[];
  /** この要求を損なうおそれとして記録されたリスク */
  riskIds: string[];
  /** 関係する案件共通条件（公差の記録有無など） */
  conditionIds: string[];
}

/** 案件の背景：どんな端子で、どんな形を、なぜ狙うのか（設計判断は含めない） */
export interface ProjectBackground {
  /** どこで何に使われる端子か */
  application: string;
  /** 相手部品との関係・使われ方 */
  usage: string;
  targetShape: {
    summary: string;
    figureId: string;
    features: ShapeFeature[];
  };
  requirements: Requirement[];
  /** 形状と要求から生じる、設計上の難しさ（前提として。対処・判断は書かない） */
  challenges: string[];
  sourceRefs: EvidenceRef[];
}

export interface Project {
  id: string;
  /** 表示用の短い記号（A / B） */
  code: string;
  title: string;
  productSummary: string;
  /** 一覧で使う主要加工の要約 */
  mainOperations: string;
  focusQualities: string[];
  /** 検証状況の概要（一覧用） */
  verificationSummary: string;
  figureIds: string[];
  background: ProjectBackground;
  conditions: Condition[];
  policies: Policy[];
  stageIds: string[];
  /** 工程に割り当てない案件全体・工程横断のリスク */
  projectRiskIds: string[];
  isSynthetic: true;
}

export interface Stage {
  id: string;
  projectId: string;
  order: number;
  name: string;
  operationTypes: OperationType[];
  purpose: string;
  inputSummary: string;
  outputSummary: string;
  /** 工程固有条件（案件共通条件は Project.conditions を参照し重複させない） */
  conditions: Condition[];
  figureIds: string[];
  partIds: string[];
  coverage: Coverage;
  coverageNote: string;
  coverageSourceRefs: EvidenceRef[];
}

export interface Part {
  id: string;
  projectId: string;
  label: string;
  description: string;
}

export interface ImpactLink {
  stageId: string;
  relation: 'downstream' | 'upstream' | 'cross_stage';
  explanation: string;
  certainty: Certainty;
  sourceRefs: EvidenceRef[];
}

export interface Risk {
  id: string;
  projectId: string;
  title: string;
  phenomenon: string;
  recognition: Recognition;
  rationale: string;
  conditionIds: string[];
  partIds: string[];
  originStageIds: string[];
  attentionStageIds: string[];
  impactLinks: ImpactLink[];
  progress: Progress;
  residual: { state: ResidualState; description: string; sourceRefs: EvidenceRef[] };
  issueIds: string[];
  sourceRefs: EvidenceRef[];
}

export interface Hypothesis {
  id: string;
  statement: string;
  status: HypothesisStatus;
  basis: string;
  sourceRefs: EvidenceRef[];
}

export interface Alternative {
  id: string;
  name: string;
  intent: string;
  pros: string[];
  cons: string[];
  outcome: Outcome;
  evaluationIds: string[];
  /** 採否理由。記録がない場合は null（UI で「記録なし」） */
  decisionReason: string | null;
  sourceRefs: EvidenceRef[];
}

export interface Evaluation {
  id: string;
  alternativeIds: string[];
  method: string;
  conditions: string;
  result: string;
  limits: string;
  evidenceStage: EvidenceStage;
  sourceRefs: EvidenceRef[];
}

export interface IssueEvent {
  id: string;
  /** 記録上の順序。日付不明でも順序のみ表示する */
  order: number;
  date: string | null;
  kind: 'concern' | 'observation' | 'design_review' | 'cae' | 'trial' | 'decision';
  summary: string;
  sourceRefs: EvidenceRef[];
}

export interface Decision {
  id: string;
  alternativeId: string | null;
  outcome: Outcome;
  reason: string | null;
  /** 優先した要求・制約 */
  prioritized: string[];
  basisEvaluationIds: string[];
  sourceRefs: EvidenceRef[];
  date: string | null;
}

export interface ReuseCheck {
  /** Condition.key と対応。条件差比較で確認候補として表示する */
  conditionKey: string;
  check: string;
}

export interface Issue {
  id: string;
  projectId: string;
  riskIds: string[];
  title: string;
  question: string;
  /** なぜ重要か */
  importance: string;
  /** 判断結果の要約 */
  resultSummary: string;
  conditionIds: string[];
  figureIds: string[];
  hypotheses: Hypothesis[];
  /** 案比較についての注記（例: 比較した別案は記録なし） */
  alternativesNote: string | null;
  alternatives: Alternative[];
  evaluations: Evaluation[];
  events: IssueEvent[];
  decisions: Decision[];
  applicability: string;
  unknowns: string[];
  nextChecks: string[];
  reuseChecks: ReuseCheck[];
  tags: string[];
}

// ---- 資料・図 ----
export interface EvidenceSection {
  id: string;
  title: string;
  summary: string;
  /** 教材のページ表示（例: p.2） */
  pageLabel?: string;
}

export type EvidenceDocType =
  | 'design_requirements'
  | 'cae_memo'
  | 'trial_record'
  | 'review_memo'
  | 'observation_memo'
  | 'textbook';

export interface Evidence {
  id: string;
  scope: 'project' | 'knowledge';
  projectId?: string;
  title: string;
  type: EvidenceDocType;
  revision: string;
  date: string | null;
  contentPath: string;
  sections: EvidenceSection[];
  figureIds: string[];
  /** 検証条件・資料の位置づけの注記 */
  verificationNote: string;
  isSynthetic: true;
}

export interface FigureMarker {
  id: string;
  partId?: string;
  x: number;
  y: number;
  label: string;
}

export interface Figure {
  id: string;
  scope: 'project' | 'knowledge';
  projectId?: string;
  topicId?: string;
  stageId?: string;
  /** 図の種別表示（例: 工程模式図） */
  kindLabel: string;
  src: string;
  alt: string;
  viewBox: { width: number; height: number };
  markers: FigureMarker[];
  isSchematic: true;
}

// ---- ナレッジ側 ----
export interface KnowledgeAuthority {
  kind: KnowledgeKind;
  approval: Approval;
  revision: string;
  effectiveDate: string | null;
  approvedBy: string | null;
  scopeNote: string;
  isSynthetic: boolean;
}

export interface KnowledgeCategory {
  id: string;
  parentId: string | null;
  title: string;
  summary: string;
  order: number;
  /** 未整備の分類も目次に示す（空＝知識が存在しない、ではない） */
  status: 'available' | 'not_prepared';
}

export interface KnowledgeTopic {
  id: string;
  primaryCategoryId: string;
  relatedCategoryIds: string[];
  title: string;
  summary: string;
  principle: string;
  factors: string[];
  scopeNote: string;
  figureIds: string[];
  relatedTopicIds: string[];
  operationTypes: OperationType[];
  tags: string[];
  sourceRefs: EvidenceRef[];
  authority: KnowledgeAuthority;
  /** 整備段階（4.8）。デモは L2 */
  level: 'L1' | 'L2' | 'L3';
}

export interface Guideline {
  id: string;
  topicIds: string[];
  title: string;
  checkPoint: string;
  rationale: string;
  applicability: string;
  limitations: string;
  checkMethods: string[];
  operationTypes: OperationType[];
  authority: KnowledgeAuthority;
  sourceRefs: EvidenceRef[];
  tags: string[];
}

export interface TopicIssueLink {
  topicId: string;
  issueId: string;
  relation: 'hypothesis' | 'design_consideration' | 'related_phenomenon' | 'evaluated_example';
  explanation: string;
  sourceRefs: EvidenceRef[];
}

export interface StageGuidelineLink {
  stageId: string;
  guidelineId: string;
  issueIds: string[];
  relation: 'attention_record' | 'impact_reference' | 'not_applicable_recorded';
  explanation: string;
  sourceRefs: EvidenceRef[];
}

// ---- 検索辞書 ----
export interface DictionaryGroup {
  id: string;
  /** 代表語 */
  label: string;
  /** 展開語（代表語を含む）。完全同義とは限らず、検索拡張として扱う */
  terms: string[];
}

/** 金型の全体像（ストリップレイアウト・金型レイアウト）。図上の工程位置は viewBox の x 座標 */
export interface ProcessLayout {
  projectId: string;
  stripFigureId: string;
  dieFigureId: string;
  /** 図上の1工程分の幅（viewBox 単位） */
  pitch: number;
  stations: { stageId: string; cx: number }[];
  /** レイアウトの要点（架空） */
  notes: { label: string; value: string }[];
}
