/*
 * データ整合性検証（仕様書 11.5）。テスト・起動時に実行し、エラー文字列の配列を返す。
 * 推論で因果・検証結果を補完しない。参照が解決できないものはすべてエラーとする。
 */
import type {
  DictionaryGroup,
  Evidence,
  EvidenceRef,
  Figure,
  Guideline,
  Issue,
  KnowledgeCategory,
  KnowledgeTopic,
  Part,
  Project,
  Risk,
  Stage,
  StageGuidelineLink,
  TopicIssueLink,
  ProcessLayout,
} from './types';

export interface ValidationInput {
  projects: readonly Project[];
  stages: readonly Stage[];
  parts: readonly Part[];
  risks: readonly Risk[];
  issues: readonly Issue[];
  evidence: readonly Evidence[];
  figures: readonly Figure[];
  categories: readonly KnowledgeCategory[];
  topics: readonly KnowledgeTopic[];
  guidelines: readonly Guideline[];
  topicIssueLinks: readonly TopicIssueLink[];
  stageGuidelineLinks: readonly StageGuidelineLink[];
  dictionary: readonly DictionaryGroup[];
  layouts?: readonly ProcessLayout[];
}

export interface AssetReader {
  /** public 配下のパス（/demo-assets/...）の内容を返す。存在しなければ undefined */
  read(path: string): string | undefined;
}

export function validateDataset(d: ValidationInput, assets?: AssetReader): string[] {
  const errors: string[] = [];
  const err = (m: string) => errors.push(m);

  // ---- ID重複 ----
  const allIds = new Map<string, string>();
  const register = (kind: string, id: string) => {
    if (allIds.has(id)) err(`ID重複: ${id}（${allIds.get(id)} と ${kind}）`);
    else allIds.set(id, kind);
  };
  d.projects.forEach((x) => register('project', x.id));
  d.stages.forEach((x) => register('stage', x.id));
  d.parts.forEach((x) => register('part', x.id));
  d.risks.forEach((x) => register('risk', x.id));
  d.issues.forEach((x) => register('issue', x.id));
  d.evidence.forEach((x) => register('evidence', x.id));
  d.figures.forEach((x) => register('figure', x.id));
  d.categories.forEach((x) => register('category', x.id));
  d.topics.forEach((x) => register('topic', x.id));
  d.guidelines.forEach((x) => register('guideline', x.id));
  const condIds = new Map<string, string>();
  const regCond = (owner: string, id: string) => {
    if (condIds.has(id) || allIds.has(id)) err(`条件ID重複: ${id}`);
    condIds.set(id, owner);
  };
  d.projects.forEach((p) => p.conditions.forEach((c) => regCond(p.id, c.id)));
  d.stages.forEach((s) => s.conditions.forEach((c) => regCond(s.projectId, c.id)));
  const subIds = new Set<string>();
  for (const i of d.issues) {
    for (const x of [...i.hypotheses, ...i.alternatives, ...i.evaluations, ...i.events, ...i.decisions]) {
      if (subIds.has(x.id)) err(`課題内ID重複: ${x.id}`);
      subIds.add(x.id);
    }
  }

  const P = new Map(d.projects.map((x) => [x.id, x]));
  const S = new Map(d.stages.map((x) => [x.id, x]));
  const PT = new Map(d.parts.map((x) => [x.id, x]));
  const R = new Map(d.risks.map((x) => [x.id, x]));
  const I = new Map(d.issues.map((x) => [x.id, x]));
  const E = new Map(d.evidence.map((x) => [x.id, x]));
  const F = new Map(d.figures.map((x) => [x.id, x]));
  const C = new Map(d.categories.map((x) => [x.id, x]));
  const T = new Map(d.topics.map((x) => [x.id, x]));
  const G = new Map(d.guidelines.map((x) => [x.id, x]));

  // ---- 資料参照 ----
  const checkRef = (ctx: string, ref: EvidenceRef, opts: { projectId?: string; scope?: 'project' | 'knowledge' } = {}) => {
    const doc = E.get(ref.evidenceId);
    if (!doc) return err(`${ctx}: 資料 ${ref.evidenceId} が存在しない`);
    if (!doc.sections.some((s) => s.id === ref.sectionId)) err(`${ctx}: 資料 ${ref.evidenceId} に節 ${ref.sectionId} がない`);
    if (opts.scope && doc.scope !== opts.scope) err(`${ctx}: 資料 ${doc.id} のスコープが ${opts.scope} でない`);
    if (opts.projectId && doc.scope === 'project' && doc.projectId !== opts.projectId)
      err(`${ctx}: 資料 ${doc.id} は別案件（${doc.projectId}）の資料`);
    if (ref.figureId && !F.has(ref.figureId)) err(`${ctx}: 図 ${ref.figureId} が存在しない`);
    if (ref.partId && !PT.has(ref.partId)) err(`${ctx}: 部位 ${ref.partId} が存在しない`);
  };
  const checkRefs = (ctx: string, refs: EvidenceRef[], opts?: Parameters<typeof checkRef>[2]) =>
    refs.forEach((r) => checkRef(ctx, r, opts));

  // ---- 案件 ----
  for (const p of d.projects) {
    if (!p.isSynthetic) err(`${p.id}: isSynthetic でない`);
    p.figureIds.forEach((f) => F.has(f) || err(`${p.id}: 図 ${f} がない`));
    p.stageIds.forEach((s) => {
      const st = S.get(s);
      if (!st) err(`${p.id}: 工程 ${s} がない`);
      else if (st.projectId !== p.id) err(`${p.id}: 工程 ${s} は別案件`);
    });
    p.projectRiskIds.forEach((r) => R.get(r)?.projectId === p.id || err(`${p.id}: 案件リスク ${r} が不正`));
    for (const c of p.conditions) {
      checkRefs(`${p.id}/${c.id}`, c.sourceRefs, { projectId: p.id });
      checkConditionState(`${p.id}/${c.id}`, c, err);
    }
    // 背景（用途・目標形状・要求仕様）
    const bg = p.background;
    const tf = F.get(bg.targetShape.figureId);
    if (!tf) err(`${p.id}: 目標形状図 ${bg.targetShape.figureId} がない`);
    else if (tf.projectId !== p.id) err(`${p.id}: 目標形状図は別案件`);
    bg.targetShape.features.forEach((f) => !f.partId || PT.get(f.partId)?.projectId === p.id || err(`${p.id}: 形状特徴の部位 ${f.partId} が不正`));
    checkRefs(`${p.id}/background`, bg.sourceRefs, { projectId: p.id });
    if (bg.requirements.length === 0) err(`${p.id}: 要求仕様がない`);
    for (const rq of bg.requirements) {
      rq.partIds.forEach((x) => PT.get(x)?.projectId === p.id || err(`${rq.id}: 部位 ${x} が案件にない`));
      rq.riskIds.forEach((x) => R.get(x)?.projectId === p.id || err(`${rq.id}: リスク ${x} が案件にない`));
      rq.conditionIds.forEach((x) => condIds.get(x) === p.id || err(`${rq.id}: 条件 ${x} が案件にない`));
    }
    for (const pol of p.policies) {
      pol.conditionIds.forEach((c) => condIds.get(c) === p.id || err(`${pol.id}: 条件 ${c} が案件にない`));
      pol.stageIds.forEach((s) => S.get(s)?.projectId === p.id || err(`${pol.id}: 工程 ${s} が案件にない`));
      pol.riskIds.forEach((r) => R.get(r)?.projectId === p.id || err(`${pol.id}: リスク ${r} が案件にない`));
      checkRefs(pol.id, pol.sourceRefs, { projectId: p.id });
    }
    // 工程順の重複
    const orders = d.stages.filter((s) => s.projectId === p.id).map((s) => s.order);
    if (new Set(orders).size !== orders.length) err(`${p.id}: 工程順が重複`);
    const listed = new Set(p.stageIds);
    d.stages.filter((s) => s.projectId === p.id).forEach((s) => listed.has(s.id) || err(`${p.id}: 工程 ${s.id} が stageIds にない`));
  }

  for (const s of d.stages) {
    if (!P.has(s.projectId)) err(`${s.id}: 案件 ${s.projectId} がない`);
    s.figureIds.forEach((f) => F.has(f) || err(`${s.id}: 図 ${f} がない`));
    s.partIds.forEach((pt) => PT.get(pt)?.projectId === s.projectId || err(`${s.id}: 部位 ${pt} が案件にない`));
    checkRefs(`${s.id}.coverage`, s.coverageSourceRefs, { projectId: s.projectId });
    for (const c of s.conditions) {
      if (c.scope !== 'stage') err(`${s.id}/${c.id}: 工程固有条件の scope が stage でない`);
      checkRefs(`${s.id}/${c.id}`, c.sourceRefs, { projectId: s.projectId });
      checkConditionState(`${s.id}/${c.id}`, c, err);
    }
    if (s.coverage === 'reviewed_no_concern' && s.coverageSourceRefs.length === 0)
      err(`${s.id}: reviewed_no_concern に根拠がない`);
    if (s.operationTypes.length === 0) err(`${s.id}: 工程種別がない`);
    // カバレッジとリスク記録の整合
    const own = d.risks.filter((r) => r.attentionStageIds.includes(s.id));
    if (s.coverage === 'risk_recorded' && own.length === 0) err(`${s.id}: risk_recorded だが着目リスクがない`);
    if (s.coverage !== 'risk_recorded' && own.length > 0) err(`${s.id}: 着目リスクがあるのに coverage=${s.coverage}`);
  }

  for (const pt of d.parts) if (!P.has(pt.projectId)) err(`${pt.id}: 案件がない`);

  // ---- リスク ----
  for (const r of d.risks) {
    const ctx = r.id;
    if (!P.has(r.projectId)) err(`${ctx}: 案件 ${r.projectId} がない`);
    const sameProjectStage = (sid: string) => S.get(sid)?.projectId === r.projectId;
    r.conditionIds.forEach((c) => condIds.get(c) === r.projectId || err(`${ctx}: 条件 ${c} が案件にない`));
    r.partIds.forEach((p) => PT.get(p)?.projectId === r.projectId || err(`${ctx}: 部位 ${p} が案件にない`));
    [...r.originStageIds, ...r.attentionStageIds].forEach((s) => sameProjectStage(s) || err(`${ctx}: 工程 ${s} が案件にない`));
    for (const l of r.impactLinks) {
      if (!sameProjectStage(l.stageId)) err(`${ctx}: 影響先工程 ${l.stageId} が案件にない`);
      if (r.attentionStageIds.includes(l.stageId)) err(`${ctx}: 着目工程 ${l.stageId} を影響先にも登録`);
      checkRefs(`${ctx}.impact(${l.stageId})`, l.sourceRefs, { projectId: r.projectId });
    }
    checkRefs(`${ctx}.residual`, r.residual.sourceRefs, { projectId: r.projectId });
    checkRefs(ctx, r.sourceRefs, { projectId: r.projectId });
    if (r.sourceRefs.length === 0) err(`${ctx}: 根拠がない`);
    // リスク↔課題の双方向
    for (const iid of r.issueIds) {
      const issue = I.get(iid);
      if (!issue) err(`${ctx}: 課題 ${iid} がない`);
      else if (!issue.riskIds.includes(r.id)) err(`${ctx}: 課題 ${iid} からの逆参照がない`);
    }
  }

  // ---- 課題 ----
  for (const i of d.issues) {
    const ctx = i.id;
    if (!P.has(i.projectId)) err(`${ctx}: 案件がない`);
    if (i.riskIds.length === 0) err(`${ctx}: リスクに接続していない`);
    for (const rid of i.riskIds) {
      const r = R.get(rid);
      if (!r) err(`${ctx}: リスク ${rid} がない`);
      else {
        if (r.projectId !== i.projectId) err(`${ctx}: リスク ${rid} は別案件`);
        if (!r.issueIds.includes(i.id)) err(`${ctx}: リスク ${rid} からの逆参照がない`);
      }
    }
    i.conditionIds.forEach((c) => condIds.get(c) === i.projectId || err(`${ctx}: 条件 ${c} が案件にない`));
    i.figureIds.forEach((f) => {
      const fg = F.get(f);
      if (!fg) err(`${ctx}: 図 ${f} がない`);
      else if (fg.projectId !== i.projectId) err(`${ctx}: 図 ${f} は別案件`);
    });
    const opt = { projectId: i.projectId, scope: 'project' as const };
    const altIds = new Set(i.alternatives.map((a) => a.id));
    const evIds = new Set(i.evaluations.map((e) => e.id));
    i.hypotheses.forEach((h) => checkRefs(`${ctx}/${h.id}`, h.sourceRefs, opt));
    for (const a of i.alternatives) {
      a.evaluationIds.forEach((e) => evIds.has(e) || err(`${ctx}/${a.id}: 評価 ${e} がない`));
      checkRefs(`${ctx}/${a.id}`, a.sourceRefs, opt);
    }
    for (const e of i.evaluations) {
      e.alternativeIds.forEach((a) => altIds.has(a) || err(`${ctx}/${e.id}: 案 ${a} がない`));
      checkRefs(`${ctx}/${e.id}`, e.sourceRefs, opt);
      // E1〜E4 に対応する資料
      if (e.evidenceStage !== 'E0' && e.sourceRefs.length === 0) err(`${ctx}/${e.id}: ${e.evidenceStage} に資料がない`);
    }
    i.events.forEach((ev) => checkRefs(`${ctx}/${ev.id}`, ev.sourceRefs, opt));
    const orders = i.events.map((e) => e.order);
    if (new Set(orders).size !== orders.length) err(`${ctx}: 経緯の順序が重複`);
    for (const dc of i.decisions) {
      if (dc.alternativeId && !altIds.has(dc.alternativeId)) err(`${ctx}/${dc.id}: 案 ${dc.alternativeId} がない`);
      if (dc.alternativeId) {
        const alt = i.alternatives.find((a) => a.id === dc.alternativeId);
        if (alt && alt.outcome !== dc.outcome) err(`${ctx}/${dc.id}: 判断と案の採否が不一致`);
      }
      dc.basisEvaluationIds.forEach((e) => evIds.has(e) || err(`${ctx}/${dc.id}: 評価 ${e} がない`));
      checkRefs(`${ctx}/${dc.id}`, dc.sourceRefs, opt);
      if (dc.sourceRefs.length === 0) err(`${ctx}/${dc.id}: 判断に根拠がない`);
    }
    i.reuseChecks.forEach((rc) => {
      const keys = new Set(P.get(i.projectId)?.conditions.map((c) => c.key));
      if (!keys.has(rc.conditionKey)) err(`${ctx}: 再利用確認のキー ${rc.conditionKey} が案件条件にない`);
    });
  }

  // ---- 資料 ----
  for (const e of d.evidence) {
    if (!e.isSynthetic) err(`${e.id}: isSynthetic でない`);
    if (e.scope === 'project' && !(e.projectId && P.has(e.projectId))) err(`${e.id}: 案件資料の projectId が不正`);
    if (e.scope === 'knowledge' && e.projectId) err(`${e.id}: 教材に projectId がある`);
    if (!e.revision) err(`${e.id}: 版がない`);
    if (e.sections.length === 0) err(`${e.id}: 節がない`);
    if (new Set(e.sections.map((s) => s.id)).size !== e.sections.length) err(`${e.id}: 節ID重複`);
    if (e.scope === 'knowledge') e.sections.forEach((s) => s.pageLabel || err(`${e.id}#${s.id}: 教材のページ表示がない`));
    e.figureIds.forEach((f) => F.has(f) || err(`${e.id}: 図 ${f} がない`));
    if (assets) {
      const html = assets.read(e.contentPath);
      if (html === undefined) err(`${e.id}: 資料ファイル ${e.contentPath} が存在しない`);
      else {
        for (const s of e.sections) if (!html.includes(`id="${s.id}"`)) err(`${e.id}: 資料本文に節 #${s.id} がない`);
        if (!html.includes('架空')) err(`${e.id}: 資料本文に架空表示がない`);
        for (const m of html.matchAll(/src="\.\.\/figures\/([^"]+)"/g)) {
          if (assets.read(`/demo-assets/figures/${m[1]}`) === undefined) err(`${e.id}: 図ファイル ${m[1]} が存在しない`);
        }
      }
    }
  }

  // ---- 図 ----
  for (const f of d.figures) {
    if (f.projectId && !P.has(f.projectId)) err(`${f.id}: 案件がない`);
    if (f.stageId && S.get(f.stageId)?.projectId !== f.projectId) err(`${f.id}: 工程 ${f.stageId} が案件にない`);
    if (f.topicId && !T.has(f.topicId)) err(`${f.id}: トピックがない`);
    if (!f.alt) err(`${f.id}: 代替テキストがない`);
    for (const m of f.markers) {
      if (m.partId) {
        const pt = PT.get(m.partId);
        if (!pt) err(`${f.id}/${m.id}: 部位 ${m.partId} がない`);
        else if (pt.projectId !== f.projectId) err(`${f.id}/${m.id}: 部位 ${m.partId} は別案件`);
      }
      if (m.x < 0 || m.y < 0 || m.x > f.viewBox.width || m.y > f.viewBox.height) err(`${f.id}/${m.id}: マーカーが図の範囲外`);
    }
    if (assets && assets.read(f.src) === undefined) err(`${f.id}: 図ファイル ${f.src} が存在しない`);
  }
  // 工程に部位があれば、図上のマーカーで示されていること
  for (const s of d.stages) {
    const markerParts = new Set(s.figureIds.flatMap((fid) => F.get(fid)?.markers.map((m) => m.partId) ?? []));
    s.partIds.forEach((p) => markerParts.has(p) || err(`${s.id}: 部位 ${p} のマーカーが工程図にない`));
  }

  // ---- 分類 ----
  for (const c of d.categories) {
    if (c.parentId && !C.has(c.parentId)) err(`${c.id}: 親分類がない`);
    // 循環
    const seen = new Set<string>();
    let cur: KnowledgeCategory | undefined = c;
    while (cur?.parentId) {
      if (seen.has(cur.id)) {
        err(`${c.id}: 分類が循環`);
        break;
      }
      seen.add(cur.id);
      cur = C.get(cur.parentId);
    }
    if (c.status === 'available' && !d.topics.some((t) => t.primaryCategoryId === c.id))
      err(`${c.id}: 整備済み分類に主トピックがない（孤立）`);
  }

  // ---- 知識の権威性（正式承認は架空fixtureで禁止） ----
  const checkAuthority = (ctx: string, a: KnowledgeTopic['authority']) => {
    if (a.approval === 'approved' || a.kind === 'formal_standard') err(`${ctx}: 架空fixtureで正式承認・正式基準は使用しない`);
    if (!a.isSynthetic) err(`${ctx}: isSynthetic でない`);
    if (!a.revision) err(`${ctx}: 版がない`);
  };

  for (const t of d.topics) {
    if (!C.has(t.primaryCategoryId)) err(`${t.id}: 主分類 ${t.primaryCategoryId} がない`);
    t.relatedCategoryIds.forEach((c) => {
      if (!C.has(c)) err(`${t.id}: 関連分類 ${c} がない`);
      if (c === t.primaryCategoryId) err(`${t.id}: 主分類を関連分類にも登録`);
    });
    t.relatedTopicIds.forEach((x) => (T.has(x) && x !== t.id) || err(`${t.id}: 関連トピック ${x} が不正`));
    t.figureIds.forEach((f) => F.get(f)?.scope === 'knowledge' || err(`${t.id}: 教材図 ${f} が不正`));
    checkRefs(t.id, t.sourceRefs, { scope: 'knowledge' });
    if (t.sourceRefs.length === 0) err(`${t.id}: 出典がない`);
    checkAuthority(t.id, t.authority);
  }

  for (const g of d.guidelines) {
    if (g.topicIds.length === 0) err(`${g.id}: トピックに接続していない`);
    g.topicIds.forEach((t) => T.has(t) || err(`${g.id}: トピック ${t} がない`));
    checkRefs(g.id, g.sourceRefs, { scope: 'knowledge' });
    if (g.sourceRefs.length === 0) err(`${g.id}: 出典がない`);
    if (g.operationTypes.length === 0) err(`${g.id}: 候補工程種別がない`);
    checkAuthority(g.id, g.authority);
  }

  // ---- TopicIssueLink ----
  const tilKeys = new Set<string>();
  for (const l of d.topicIssueLinks) {
    const key = `${l.topicId}|${l.issueId}`;
    if (tilKeys.has(key)) err(`TopicIssueLink 重複: ${key}`);
    tilKeys.add(key);
    if (!T.has(l.topicId)) err(`TopicIssueLink ${key}: トピックがない`);
    const issue = I.get(l.issueId);
    if (!issue) err(`TopicIssueLink ${key}: 課題がない`);
    if (!l.explanation) err(`TopicIssueLink ${key}: 関連理由がない`);
    checkRefs(`TopicIssueLink ${key}`, l.sourceRefs, { projectId: issue?.projectId, scope: 'project' });
  }

  // ---- StageGuidelineLink ----
  const sglKeys = new Set<string>();
  for (const l of d.stageGuidelineLinks) {
    const key = `${l.stageId}|${l.guidelineId}`;
    if (sglKeys.has(key)) err(`StageGuidelineLink 重複: ${key}`);
    sglKeys.add(key);
    const stage = S.get(l.stageId);
    const g = G.get(l.guidelineId);
    if (!stage) err(`StageGuidelineLink ${key}: 工程がない`);
    if (!g) err(`StageGuidelineLink ${key}: 指針がない`);
    if (stage && g && !g.operationTypes.some((op) => stage.operationTypes.includes(op)))
      err(`StageGuidelineLink ${key}: 指針の候補工程種別が工程に該当しない`);
    if (l.sourceRefs.length === 0) err(`StageGuidelineLink ${key}: 出典がない`);
    checkRefs(`StageGuidelineLink ${key}`, l.sourceRefs, { projectId: stage?.projectId, scope: 'project' });
    if (l.relation === 'not_applicable_recorded' && !l.explanation) err(`StageGuidelineLink ${key}: 対象外の理由がない`);
    for (const iid of l.issueIds) {
      const issue = I.get(iid);
      if (!issue) {
        err(`StageGuidelineLink ${key}: 課題 ${iid} がない`);
        continue;
      }
      if (stage && issue.projectId !== stage.projectId) err(`StageGuidelineLink ${key}: 課題 ${iid} は別案件`);
      const issueRisks = issue.riskIds.map((r) => R.get(r)).filter((r): r is Risk => !!r);
      const attention = issueRisks.some((r) => r.attentionStageIds.includes(l.stageId));
      const impact = issueRisks.some((r) => r.impactLinks.some((il) => il.stageId === l.stageId));
      if (l.relation === 'attention_record' && !attention) err(`StageGuidelineLink ${key}: 着目記録だが課題のリスクの着目工程でない`);
      if (l.relation === 'impact_reference' && !impact) err(`StageGuidelineLink ${key}: 影響先参照だが明示的な影響リンクがない`);
    }
  }

  // ---- 辞書 ----
  const terms = new Set<string>();
  for (const g of d.dictionary) {
    if (!g.terms.includes(g.label)) err(`辞書 ${g.id}: 代表語が展開語に含まれない`);
    for (const t of g.terms) {
      if (terms.has(t)) err(`辞書: 語 ${t} が複数グループに重複`);
      terms.add(t);
    }
  }

  // ---- 金型の全体像 ----
  for (const l of d.layouts ?? []) {
    const ctx = `layout(${l.projectId})`;
    if (!P.has(l.projectId)) err(`${ctx}: 案件が存在しない`);
    for (const fid of [l.stripFigureId, l.dieFigureId]) {
      const f = F.get(fid);
      if (!f) err(`${ctx}: 図 ${fid} が存在しない`);
      else if (f.projectId !== l.projectId) err(`${ctx}: 図 ${fid} が別案件のもの`);
    }
    const projStages = d.stages.filter((x) => x.projectId === l.projectId).sort((a, b) => a.order - b.order);
    const ids = l.stations.map((x) => x.stageId);
    if (ids.join() !== projStages.map((x) => x.id).join()) err(`${ctx}: 工程位置が案件の全工程（順序どおり）と一致しない`);
    for (const st of l.stations) if (!S.has(st.stageId)) err(`${ctx}: 工程 ${st.stageId} が存在しない`);
  }

  return errors;
}

function checkConditionState(ctx: string, c: { value: unknown; state: string; note: string }, err: (m: string) => void) {
  if ((c.state === 'not_recorded' || c.state === 'not_applicable') && c.value !== null) err(`${ctx}: 未記録・対象外なのに値がある`);
  if ((c.state === 'confirmed' || c.state === 'assumed') && c.value === null) err(`${ctx}: 確認済み・仮定なのに値が null`);
  if (c.state === 'not_recorded' && !c.note) err(`${ctx}: 未記録の理由・注記がない`);
}
