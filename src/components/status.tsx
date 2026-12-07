/*
 * 状態表示の共通部品（shadcn/ui Badge ベース）。
 * 状態は色だけに頼らず、必ず記号か文言で示す（仕様書 10.1）。「対策決定」を緑で表示しない。
 */
import type { ReactNode } from 'react';
import { FileText } from 'lucide-react';
import { useEvidencePreview } from '@/components/EvidencePreview';
import { Badge } from '@/components/ui/badge';
import { getEvidence } from '@/data/repository';
import * as L from '@/domain/labels';
import type { Condition, Coverage, EvidenceRef, EvidenceStage, Progress, Recognition, ResidualState } from '@/domain/types';
import { cn } from '@/lib/utils';

export const recognitionSymbol: Record<Recognition, string> = { anticipated: '◇', observed: '◆', unknown: '？' };

export function RecognitionBadge({ value }: { value: Recognition }) {
  return (
    <Badge variant={value === 'observed' ? 'caution' : 'outline'} title="認識契機">
      <span aria-hidden="true">{recognitionSymbol[value]}</span>
      {L.recognitionLabel[value]}
    </Badge>
  );
}

export function ProgressBadge({ value }: { value: Progress }) {
  return (
    <Badge variant="secondary" title="検討の進捗（対策決定＝リスクが消えたことではない）">
      {L.progressLabel[value]}
    </Badge>
  );
}

export function ResidualBadge({ value }: { value: ResidualState }) {
  return (
    <Badge variant={value === 'acceptable_within_conditions' ? 'outline' : 'caution'} title="対策後の状態">
      <span aria-hidden="true">△</span>残：{L.residualLabel[value]}
    </Badge>
  );
}

export function EvidenceStageBadge({ value }: { value: EvidenceStage }) {
  return (
    <Badge variant="outline" className="font-normal" title="評価の到達点（E0 根拠未確認〜E4 量産確認）">
      {value} {L.evidenceStageLabel[value]}
    </Badge>
  );
}

export const coverageSymbol: Record<Coverage, string> = {
  risk_recorded: '●',
  reviewed_no_concern: '○',
  not_recorded: '—',
  not_applicable: '×',
};

export const coverageText: Record<Coverage, string> = {
  risk_recorded: 'リスク記録あり',
  reviewed_no_concern: '確認記録あり・懸念なし（記録範囲内）',
  not_recorded: '固有リスク未記録（安全を意味しない）',
  not_applicable: '対象外',
};

/** 未記録・未確認などの欠損表示（空白のままにしない） */
export function Missing({ children = '未記録', className }: { children?: ReactNode; className?: string }) {
  return (
    <Badge variant="muted" className={cn('font-normal', className)}>
      {children}
    </Badge>
  );
}

export function ConditionValue({ condition }: { condition: Condition }) {
  if (condition.value === null) return <Missing>{L.conditionStateLabel[condition.state]}</Missing>;
  return (
    <span>
      {String(condition.value)}
      {condition.unit ? ` ${condition.unit}` : ''}
      {condition.state === 'assumed' && <span className="text-caution text-xs">（仮定）</span>}
    </span>
  );
}

/** 根拠資料への参照（資料ID・節）。押すと S05 根拠資料プレビューを開く */
export function EvidenceRefLink({ evRef }: { evRef: EvidenceRef }) {
  const preview = useEvidencePreview();
  const view = getEvidence(evRef);
  if (!view) return <Missing>根拠未確認</Missing>;
  const label = view.section?.pageLabel ?? view.section?.title ?? evRef.sectionId;
  return (
    <button
      type="button"
      data-evidence-ref={`${evRef.evidenceId}#${evRef.sectionId}`}
      onClick={() => preview.open(evRef)}
      title={`${view.evidence.id} ${view.evidence.title}／${view.section?.title ?? ''}（架空資料・プレビューを開く）`}
      className="text-muted-foreground hover:text-primary focus-visible:ring-ring/50 inline-flex items-center gap-1 rounded-sm text-xs whitespace-nowrap underline-offset-2 outline-none hover:underline focus-visible:ring-[3px]"
    >
      <FileText className="size-3" aria-hidden="true" />
      <span className="font-mono">{view.evidence.id}</span>
      <span>{label}</span>
    </button>
  );
}

export function EvidenceRefs({ refs, className }: { refs: EvidenceRef[]; className?: string }) {
  if (refs.length === 0) return <Missing>根拠未確認</Missing>;
  return (
    <span className={cn('inline-flex flex-wrap gap-x-3 gap-y-1', className)}>
      {refs.map((r) => (
        <EvidenceRefLink key={`${r.evidenceId}#${r.sectionId}`} evRef={r} />
      ))}
    </span>
  );
}
