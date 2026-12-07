/*
 * 工程リスクマップの選択状態（仕様書 11.4）。図・リスト・パネルは単一の選択状態を共有し、URLに保持する。
 * - リスク選択時、工程が未選択または無関係なら着目工程に移動する。
 * - 工程選択変更時、無関係なリスク選択を解除する。
 */
import type { Risk } from '../../domain/types';
import type { RiskMapView } from '../../data/repository';

export type RiskFilter = 'all' | 'anticipated' | 'observed' | 'open';

export const riskFilterLabel: Record<RiskFilter, string> = {
  all: 'すべて',
  anticipated: '事前懸念',
  observed: '顕在化',
  open: '残留・未確認',
};

export const riskFilterDescription: Record<RiskFilter, string> = {
  all: '記録されたすべてのリスク',
  anticipated: '認識契機が「事前懸念」のリスク',
  observed: '認識契機が「顕在化」のリスク',
  open: '対策後の状態が「記録条件内で許容確認」以外、または検討が未完了（未検討・検討中・保留）のリスク',
};

export interface Selection {
  stageId?: string;
  riskId?: string;
  partId?: string;
  filter: RiskFilter;
}

export interface NormalizedSelection extends Selection {
  /** URLの不正値についての案内 */
  notices: string[];
}

export function matchesFilter(risk: Risk, filter: RiskFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'anticipated':
      return risk.recognition === 'anticipated';
    case 'observed':
      return risk.recognition === 'observed';
    case 'open':
      return risk.residual.state !== 'acceptable_within_conditions' || risk.progress !== 'decision_made';
  }
}

export function isRiskRelatedToStage(risk: Risk, stageId: string): boolean {
  return (
    risk.attentionStageIds.includes(stageId) ||
    risk.originStageIds.includes(stageId) ||
    risk.impactLinks.some((l) => l.stageId === stageId)
  );
}

export function parseFilter(value: string | null): RiskFilter | undefined {
  if (value === null) return 'all';
  return (['all', 'anticipated', 'observed', 'open'] as const).find((f) => f === value);
}

/** URLから得た値を検証し、矛盾を解消した選択状態を返す */
export function normalizeSelection(
  map: RiskMapView,
  raw: { stage: string | null; risk: string | null; part: string | null; filter: string | null },
): NormalizedSelection {
  const notices: string[] = [];
  const stageIds = new Set(map.stages.map((s) => s.stage.id));
  let stageId = raw.stage ?? undefined;
  let riskId = raw.risk ?? undefined;
  let partId = raw.part ?? undefined;
  let filter = parseFilter(raw.filter);
  if (!filter) {
    notices.push(`絞り込み条件「${raw.filter}」は無効なため、すべて表示しています。`);
    filter = 'all';
  }
  if (stageId && !stageIds.has(stageId)) {
    notices.push(`工程「${stageId}」はこの案件にありません。`);
    stageId = undefined;
  }
  const risk = riskId ? map.risks.find((r) => r.id === riskId) : undefined;
  if (riskId && !risk) {
    notices.push(`リスク「${riskId}」はこの案件にありません。`);
    riskId = undefined;
  }
  if (risk && (!stageId || !isRiskRelatedToStage(risk, stageId))) {
    stageId = risk.attentionStageIds[0] ?? stageId;
  }
  if (partId) {
    const stage = map.stages.find((s) => s.stage.id === stageId)?.stage;
    if (!stage || !stage.partIds.includes(partId)) {
      notices.push(`部位「${partId}」は選択中の工程にありません。`);
      partId = undefined;
    }
  }
  return { stageId, riskId, partId, filter, notices };
}

/** 工程の選択（同じ工程なら解除）。無関係なリスク・部位の選択は解除する */
export function selectStage(map: RiskMapView, sel: Selection, stageId: string | undefined): Selection {
  const next: Selection = { ...sel, stageId: sel.stageId === stageId ? undefined : stageId, partId: undefined };
  if (next.riskId) {
    const risk = map.risks.find((r) => r.id === next.riskId);
    if (!risk || !next.stageId || !isRiskRelatedToStage(risk, next.stageId)) next.riskId = undefined;
  }
  return next;
}

/** リスクの選択（同じリスクなら解除）。工程が未選択・無関係なら着目工程へ移動する */
export function selectRisk(map: RiskMapView, sel: Selection, riskId: string | undefined): Selection {
  if (!riskId || sel.riskId === riskId) return { ...sel, riskId: undefined };
  const risk = map.risks.find((r) => r.id === riskId);
  if (!risk) return sel;
  const keepStage = sel.stageId && isRiskRelatedToStage(risk, sel.stageId);
  const stageId = keepStage ? sel.stageId : (risk.attentionStageIds[0] ?? sel.stageId);
  return { ...sel, riskId, stageId, partId: stageId === sel.stageId ? sel.partId : undefined };
}

export function selectPart(sel: Selection, partId: string | undefined): Selection {
  return { ...sel, partId: sel.partId === partId ? undefined : partId };
}

export function toSearchParams(sel: Selection): URLSearchParams {
  const p = new URLSearchParams();
  if (sel.stageId) p.set('stage', sel.stageId);
  if (sel.riskId) p.set('risk', sel.riskId);
  if (sel.partId) p.set('part', sel.partId);
  if (sel.filter !== 'all') p.set('filter', sel.filter);
  return p;
}
