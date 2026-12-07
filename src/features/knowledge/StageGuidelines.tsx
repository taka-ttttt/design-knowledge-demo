/*
 * S03 内の「一般的な設計上の確認観点」。工程種別から候補として出す参考観点で、案件のリスクではない。
 * リスク件数には数えず、記録との対応状態と適用可否（原則未確認）を独立に示す。
 */
import { BookMarked, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { getRisk, getStageGuidelines, type StageGuidelineRecordStatus } from '@/data/repository';
import { issuePath } from '@/features/knowledge/parts';
import { operationTypeLabel, stageGuidelineRelationLabel } from '@/domain/labels';
import type { Stage } from '@/domain/types';

const statusLabel: Record<StageGuidelineRecordStatus, string> = {
  record_exists: '関連する検討記録あり',
  no_record: '関連する検討記録なし',
  not_applicable_recorded: '対象外（記録あり）',
};

export function StageGuidelines({ stage }: { stage: Stage }) {
  const items = getStageGuidelines(stage.id);
  if (items.length === 0) return null;
  const withRecord = items.filter((i) => i.recordStatus === 'record_exists').length;
  return (
    <Collapsible className="rounded-lg border border-dashed" data-testid="stage-guidelines">
      <CollapsibleTrigger className="hover:bg-accent/50 group flex w-full items-center gap-2 rounded-lg px-4 py-3 text-left">
        <BookMarked className="text-muted-foreground size-4 shrink-0" />
        <span className="flex-1">
          <span className="text-sm font-semibold">一般的な設計上の確認観点（参考）</span>
          <span className="text-muted-foreground ml-2 text-xs">
            {stage.operationTypes.map((o) => operationTypeLabel[o]).join('・')}工程の候補 {items.length}件・うち記録との対応あり {withRecord}件
          </span>
        </span>
        <ChevronDown className="text-muted-foreground size-4 transition-transform group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-4 pb-4">
        <p className="text-muted-foreground mb-3 text-xs">
          工程の種類から機械的に出した候補で、この案件のリスクではありません（上のリスク件数には含めません）。「記録なし」は未検討を意味せず、「記録あり」も検討済み・解決済みを意味しません。
        </p>
        <ul className="space-y-2">
          {items.map(({ guideline: g, recordStatus, applicability, links, issues }) => (
            <li key={g.id} className="bg-card rounded-md border px-3 py-2.5" data-stage-guideline-id={g.id} data-record-status={recordStatus}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted-foreground font-mono text-xs">{g.id}</span>
                <Link to={`/knowledge/guidelines/${g.id}`} className="text-sm font-medium underline-offset-4 hover:underline">
                  {g.title}
                </Link>
              </div>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {g.rationale} 適用条件：{g.applicability}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                <Badge variant={recordStatus === 'record_exists' ? 'secondary' : 'muted'}>{statusLabel[recordStatus]}</Badge>
                <Badge variant="outline" className="font-normal">
                  適用可否：{applicability === 'unconfirmed' ? '未確認' : '対象外（記録あり）'}
                </Badge>
              </div>
              {links.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 text-xs">
                  {links.map((l) => (
                    <li key={l.guidelineId + l.relation} data-relation={l.relation}>
                      <span className="text-muted-foreground">{stageGuidelineRelationLabel[l.relation]}：</span>
                      {issues
                        .filter((i) => l.issueIds.includes(i.id))
                        .map((i) => (
                          <Link key={i.id} to={issuePath(i)} className="text-primary mr-2 underline-offset-2 hover:underline">
                            {getRisk(i.riskIds[0])?.title ?? i.title}
                          </Link>
                        ))}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
