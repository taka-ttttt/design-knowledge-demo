/*
 * 型付きデータアクセス層（仕様書 8.4）。画面はこの関数群の結果だけを参照する。
 * fixture を直接画面から操作しない。逆方向の一覧は同じ関係レコードから生成する。
 */
import type {
  Condition,
  Evidence,
  EvidenceRef,
  EvidenceSection,
  EvidenceStage,
  Figure,
  Guideline,
  ImpactLink,
  Issue,
  KnowledgeCategory,
  KnowledgeTopic,
  Part,
  Project,
  Risk,
  Stage,
  StageGuidelineLink,
  TopicIssueLink,
} from '../domain/types';
import { dictionary } from './fixtures/dictionary';
import { evidence } from './fixtures/evidence';
import { figures } from './fixtures/figures';
import { issues } from './fixtures/issues';
import { categories, guidelines, stageGuidelineLinks, topicIssueLinks, topics } from './fixtures/knowledge';
import { layouts } from './fixtures/layouts';
import { parts, projects, stages } from './fixtures/projects';
import { risks } from './fixtures/risks';

// ---- 生データ（検証・エクスポート用） ----
export const dataset = {
  projects,
  stages,
  parts,
  risks,
  issues,
  evidence,
  figures,
  categories,
  topics,
  guidelines,
  topicIssueLinks,
  stageGuidelineLinks,
  dictionary,
  layouts,
} as const;
export type Dataset = typeof dataset;

// ---- インデックス ----
const byId = <T extends { id: string }>(list: readonly T[]) => new Map(list.map((x) => [x.id, x]));
const projectIndex = byId(projects);
const stageIndex = byId(stages);
const partIndex = byId(parts);
const riskIndex = byId(risks);
const issueIndex = byId(issues);
const evidenceIndex = byId(evidence);
const figureIndex = byId(figures);
const categoryIndex = byId(categories);
const topicIndex = byId(topics);
const guidelineIndex = byId(guidelines);

const conditionIndex = new Map<string, Condition>();
for (const p of projects) for (const c of p.conditions) conditionIndex.set(c.id, c);
for (const s of stages) for (const c of s.conditions) conditionIndex.set(c.id, c);

const defined = <T>(x: T | undefined): x is T => x !== undefined;

// ---- 単体取得 ----
export const getStage = (id: string) => stageIndex.get(id);
export const getPart = (id: string) => partIndex.get(id);
export const getRisk = (id: string) => riskIndex.get(id);
export const getIssue = (id: string) => issueIndex.get(id);
export const getFigure = (id: string) => figureIndex.get(id);
export const getCondition = (id: string) => conditionIndex.get(id);
export const getTopic = (id: string) => topicIndex.get(id);
export const getGuideline = (id: string) => guidelineIndex.get(id);
export const getCategory = (id: string) => categoryIndex.get(id);
export const getEvidenceDoc = (id: string) => evidenceIndex.get(id);

// ---- 案件 ----
export function listProjects(): Project[] {
  return projects;
}

export function getProject(id: string): Project | undefined {
  return projectIndex.get(id);
}

export function getStages(projectId: string): Stage[] {
  return stages.filter((s) => s.projectId === projectId).sort((a, b) => a.order - b.order);
}

export function getProjectRisks(projectId: string): Risk[] {
  return risks.filter((r) => r.projectId === projectId);
}

export interface StageRiskRefs {
  stage: Stage;
  /** 自工程で着目したリスク（リスク実体） */
  attention: Risk[];
  /** 他工程からの影響先としての参照（リスク実体ではない） */
  impacts: { risk: Risk; link: ImpactLink }[];
}

export interface RiskMapView {
  project: Project;
  stages: StageRiskRefs[];
  /** 重複排除済みのリスク（全体件数はこの件数） */
  risks: Risk[];
  /** 工程に割り当てない案件全体・工程横断リスク */
  projectRisks: Risk[];
  uniqueRiskCount: number;
}

export function getRiskMap(projectId: string): RiskMapView | undefined {
  const project = getProject(projectId);
  if (!project) return undefined;
  const projectRisks = getProjectRisks(projectId);
  const stageRefs = getStages(projectId).map<StageRiskRefs>((stage) => ({
    stage,
    attention: projectRisks.filter((r) => r.attentionStageIds.includes(stage.id)),
    impacts: projectRisks.flatMap((risk) =>
      risk.impactLinks.filter((l) => l.stageId === stage.id).map((link) => ({ risk, link })),
    ),
  }));
  return {
    project,
    stages: stageRefs,
    risks: projectRisks,
    projectRisks: project.projectRiskIds.map(getRisk).filter(defined),
    uniqueRiskCount: new Set(projectRisks.map((r) => r.id)).size,
  };
}

export interface StageDetailView {
  project: Project;
  stage: Stage;
  prev?: Stage;
  next?: Stage;
  parts: Part[];
  figures: Figure[];
  attention: Risk[];
  impacts: { risk: Risk; link: ImpactLink }[];
  projectRisks: Risk[];
  /** この工程のリスクが参照する案件共通条件（重複入力せず参照表示） */
  appliedProjectConditions: Condition[];
}

export function getStageDetail(stageId: string): StageDetailView | undefined {
  const stage = getStage(stageId);
  if (!stage) return undefined;
  const project = getProject(stage.projectId);
  const map = getRiskMap(stage.projectId);
  if (!project || !map) return undefined;
  const refs = map.stages.find((s) => s.stage.id === stageId)!;
  const ordered = map.stages.map((s) => s.stage);
  const idx = ordered.findIndex((s) => s.id === stageId);
  const relatedRisks = [...refs.attention, ...refs.impacts.map((i) => i.risk)];
  const condIds = new Set(relatedRisks.flatMap((r) => r.conditionIds));
  return {
    project,
    stage,
    prev: ordered[idx - 1],
    next: ordered[idx + 1],
    parts: stage.partIds.map(getPart).filter(defined),
    figures: stage.figureIds.map(getFigure).filter(defined),
    attention: refs.attention,
    impacts: refs.impacts,
    projectRisks: map.projectRisks,
    appliedProjectConditions: project.conditions.filter((c) => condIds.has(c.id)),
  };
}

// ---- 検討課題 ----
export interface IssueDetailView {
  issue: Issue;
  project: Project;
  risks: Risk[];
  attentionStages: Stage[];
  impactStages: Stage[];
  parts: Part[];
  conditions: Condition[];
  figures: Figure[];
  relatedKnowledge: RelatedKnowledgeView;
}

export function getIssueDetail(issueId: string): IssueDetailView | undefined {
  const issue = getIssue(issueId);
  if (!issue) return undefined;
  const project = getProject(issue.projectId);
  if (!project) return undefined;
  const issueRisks = issue.riskIds.map(getRisk).filter(defined);
  const uniq = <T>(xs: T[]) => [...new Set(xs)];
  return {
    issue,
    project,
    risks: issueRisks,
    attentionStages: uniq(issueRisks.flatMap((r) => r.attentionStageIds)).map(getStage).filter(defined),
    impactStages: uniq(issueRisks.flatMap((r) => r.impactLinks.map((l) => l.stageId))).map(getStage).filter(defined),
    parts: uniq(issueRisks.flatMap((r) => r.partIds)).map(getPart).filter(defined),
    conditions: issue.conditionIds.map(getCondition).filter(defined),
    figures: issue.figureIds.map(getFigure).filter(defined),
    relatedKnowledge: getRelatedKnowledge(issueId),
  };
}

// ---- 資料 ----
export interface EvidenceView {
  evidence: Evidence;
  section?: EvidenceSection;
  project?: Project;
  figure?: Figure;
  part?: Part;
}

export function getEvidence(ref: EvidenceRef): EvidenceView | undefined {
  const doc = getEvidenceDoc(ref.evidenceId);
  if (!doc) return undefined;
  return {
    evidence: doc,
    section: doc.sections.find((s) => s.id === ref.sectionId),
    project: doc.projectId ? getProject(doc.projectId) : undefined,
    figure: ref.figureId ? getFigure(ref.figureId) : undefined,
    part: ref.partId ? getPart(ref.partId) : undefined,
  };
}

// ---- ナレッジ ----
export function listKnowledgeCategories(): KnowledgeCategory[] {
  return [...categories].sort((a, b) => a.order - b.order);
}

/** 分類指定時は主分類のトピック。関連分類のトピックは listRelatedTopics で別に取得 */
export function listTopics(categoryId?: string): KnowledgeTopic[] {
  if (!categoryId) return topics;
  return topics.filter((t) => t.primaryCategoryId === categoryId);
}

export function listRelatedTopics(categoryId: string): KnowledgeTopic[] {
  return topics.filter((t) => t.relatedCategoryIds.includes(categoryId));
}

export interface TopicIssueRef {
  link: TopicIssueLink;
  issue: Issue;
  project: Project;
  stages: Stage[];
}

const resolveTopicIssue = (link: TopicIssueLink): TopicIssueRef | undefined => {
  const issue = getIssue(link.issueId);
  const project = issue && getProject(issue.projectId);
  if (!issue || !project) return undefined;
  const stageIds = [...new Set(issue.riskIds.flatMap((r) => getRisk(r)?.attentionStageIds ?? []))];
  return { link, issue, project, stages: stageIds.map(getStage).filter(defined) };
};

export interface TopicDetailView {
  topic: KnowledgeTopic;
  primaryCategory?: KnowledgeCategory;
  relatedCategories: KnowledgeCategory[];
  guidelines: Guideline[];
  relatedIssues: TopicIssueRef[];
  /** ユニーク案件数 */
  relatedProjectCount: number;
  relatedTopics: KnowledgeTopic[];
  sources: EvidenceView[];
  figures: Figure[];
}

export function getTopicDetail(topicId: string): TopicDetailView | undefined {
  const topic = getTopic(topicId);
  if (!topic) return undefined;
  const relatedIssues = topicIssueLinks
    .filter((l) => l.topicId === topicId)
    .map(resolveTopicIssue)
    .filter(defined);
  return {
    topic,
    primaryCategory: getCategory(topic.primaryCategoryId),
    relatedCategories: topic.relatedCategoryIds.map(getCategory).filter(defined),
    guidelines: guidelines.filter((g) => g.topicIds.includes(topicId)),
    relatedIssues,
    relatedProjectCount: new Set(relatedIssues.map((r) => r.project.id)).size,
    relatedTopics: topic.relatedTopicIds.map(getTopic).filter(defined),
    sources: topic.sourceRefs.map(getEvidence).filter(defined),
    figures: topic.figureIds.map(getFigure).filter(defined),
  };
}

export interface GuidelineRecordRef {
  link: StageGuidelineLink;
  stage: Stage;
  project: Project;
  issues: Issue[];
}

export interface GuidelineDetailView {
  guideline: Guideline;
  topics: KnowledgeTopic[];
  /** 工程への明示的な対応記録（StageGuidelineLink） */
  explicitRecords: GuidelineRecordRef[];
  /** トピックを共有するだけの課題（指針への明示的な対応記録ではない） */
  topicSharedIssues: TopicIssueRef[];
  sources: EvidenceView[];
}

export function getGuidelineDetail(guidelineId: string): GuidelineDetailView | undefined {
  const guideline = getGuideline(guidelineId);
  if (!guideline) return undefined;
  const explicitRecords = stageGuidelineLinks
    .filter((l) => l.guidelineId === guidelineId)
    .map((link) => {
      const stage = getStage(link.stageId);
      const project = stage && getProject(stage.projectId);
      if (!stage || !project) return undefined;
      return { link, stage, project, issues: link.issueIds.map(getIssue).filter(defined) };
    })
    .filter(defined);
  const explicitIssueIds = new Set(explicitRecords.flatMap((r) => r.link.issueIds));
  const seen = new Set<string>();
  const topicSharedIssues = topicIssueLinks
    .filter((l) => guideline.topicIds.includes(l.topicId) && !explicitIssueIds.has(l.issueId))
    .filter((l) => (seen.has(l.issueId) ? false : (seen.add(l.issueId), true)))
    .map(resolveTopicIssue)
    .filter(defined);
  return {
    guideline,
    topics: guideline.topicIds.map(getTopic).filter(defined),
    explicitRecords,
    topicSharedIssues,
    sources: guideline.sourceRefs.map(getEvidence).filter(defined),
  };
}

/** 工程の一般確認観点：記録との対応状態（S03） */
export type StageGuidelineRecordStatus = 'record_exists' | 'no_record' | 'not_applicable_recorded';

export interface StageGuidelineView {
  guideline: Guideline;
  recordStatus: StageGuidelineRecordStatus;
  /** 適用可否は記録との対応とは独立。デモでは原則「未確認」 */
  applicability: 'unconfirmed' | 'not_applicable_recorded';
  links: StageGuidelineLink[];
  issues: Issue[];
}

export function getStageGuidelines(stageId: string): StageGuidelineView[] {
  const stage = getStage(stageId);
  if (!stage) return [];
  const candidates = guidelines.filter((g) => g.operationTypes.some((op) => stage.operationTypes.includes(op)));
  return candidates.map((g) => {
    const links = stageGuidelineLinks.filter((l) => l.stageId === stageId && l.guidelineId === g.id);
    const notApplicable = links.some((l) => l.relation === 'not_applicable_recorded');
    const recordStatus: StageGuidelineRecordStatus = notApplicable
      ? 'not_applicable_recorded'
      : links.length > 0
        ? 'record_exists'
        : 'no_record';
    return {
      guideline: g,
      recordStatus,
      applicability: notApplicable ? 'not_applicable_recorded' : 'unconfirmed',
      links,
      issues: [...new Set(links.flatMap((l) => l.issueIds))].map(getIssue).filter(defined),
    };
  });
}

export interface RelatedKnowledgeView {
  topics: { topic: KnowledgeTopic; link: TopicIssueLink }[];
  /** 関連トピック経由の指針（明示的な工程対応記録があるかを併記） */
  guidelines: { guideline: Guideline; viaTopicIds: string[]; explicitStageLinks: StageGuidelineLink[] }[];
}

export function getRelatedKnowledge(issueId: string): RelatedKnowledgeView {
  const links = topicIssueLinks.filter((l) => l.issueId === issueId);
  const topicRefs = links
    .map((link) => {
      const topic = getTopic(link.topicId);
      return topic ? { topic, link } : undefined;
    })
    .filter(defined);
  const topicIds = topicRefs.map((t) => t.topic.id);
  const explicit = stageGuidelineLinks.filter((l) => l.issueIds.includes(issueId));
  const gIds = new Set([
    ...guidelines.filter((g) => g.topicIds.some((t) => topicIds.includes(t))).map((g) => g.id),
    ...explicit.map((l) => l.guidelineId),
  ]);
  return {
    topics: topicRefs,
    guidelines: guidelines
      .filter((g) => gIds.has(g.id))
      .map((guideline) => ({
        guideline,
        viaTopicIds: guideline.topicIds.filter((t) => topicIds.includes(t)),
        explicitStageLinks: explicit.filter((l) => l.guidelineId === guideline.id),
      })),
  };
}

/** トピックに関連する課題（S08一覧の件数表示用） */
export function getTopicIssueRefs(topicId: string): TopicIssueRef[] {
  return topicIssueLinks
    .filter((l) => l.topicId === topicId)
    .map(resolveTopicIssue)
    .filter(defined);
}

/** リスクに紐づく課題（逆参照の確認用） */
export function getIssuesForRisk(riskId: string): Issue[] {
  return issues.filter((i) => i.riskIds.includes(riskId));
}

// searchAll / compareConditions は D3（横断活用）で実装する。

/** リスクに紐づく課題の評価段階（重複なし・E番号順）。リスク単位の一律の信頼度ではなく、到達した評価の種類 */
export function getRiskEvidenceStages(riskId: string): EvidenceStage[] {
  const stagesFound = new Set<EvidenceStage>();
  for (const i of getIssuesForRisk(riskId)) for (const e of i.evaluations) stagesFound.add(e.evidenceStage);
  return [...stagesFound].sort();
}

/** 案件の検討課題（ID順） */
export function getProjectIssues(projectId: string): Issue[] {
  return dataset.issues.filter((i) => i.projectId === projectId);
}

/** トピックに関係する指針 */
export function guidelinesForTopic(topicId: string): Guideline[] {
  return guidelines.filter((g) => g.topicIds.includes(topicId));
}


/** 金型の全体像（ストリップレイアウト・金型レイアウト） */
export function getProcessLayout(projectId: string) {
  const layout = layouts.find((l) => l.projectId === projectId);
  if (!layout) return undefined;
  const strip = getFigure(layout.stripFigureId);
  const die = getFigure(layout.dieFigureId);
  if (!strip || !die) return undefined;
  return { layout, strip, die };
}
