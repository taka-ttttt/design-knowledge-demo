import { EvidenceStageBadge, Missing, ProgressBadge, RecognitionBadge, ResidualBadge } from '@/components/status';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getPart, getRiskEvidenceStages, getStage, type RiskMapView } from '@/data/repository';
import { certaintyLabel } from '@/domain/labels';
import { cn } from '@/lib/utils';
import { matchesFilter, type Selection } from './selection';

/** リスク一覧（表）。マップと同じ選択状態・絞り込みを共有する */
export function RiskTable({ map, selection, onSelectRisk }: { map: RiskMapView; selection: Selection; onSelectRisk: (id: string) => void }) {
  const rows = map.risks.filter((r) => matchesFilter(r, selection.filter));
  return (
    <div className="bg-card rounded-xl border" data-testid="risk-table">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">リスク</TableHead>
            <TableHead>何が起きうるか</TableHead>
            <TableHead>着目 → 影響先</TableHead>
            <TableHead>検証</TableHead>
            <TableHead>状態</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow
              key={r.id}
              data-state={selection.riskId === r.id ? 'selected' : undefined}
              className={cn('cursor-pointer', selection.riskId === r.id && 'bg-accent/70')}
              onClick={() => onSelectRisk(r.id)}
            >
              <TableCell className="w-[26%] pl-4">
                <button type="button" className="text-left" onClick={(e) => (e.stopPropagation(), onSelectRisk(r.id))}>
                  <span className="text-muted-foreground block font-mono text-xs">{r.id}</span>
                  <span className="font-semibold">{r.title}</span>
                </button>
                <span className="text-muted-foreground block text-xs">{r.partIds.map((id) => getPart(id)?.label ?? id).join('、')}</span>
              </TableCell>
              <TableCell className="text-sm">{r.phenomenon}</TableCell>
              <TableCell className="text-sm whitespace-nowrap">
                {r.attentionStageIds.map((id) => `工程${getStage(id)?.order} ${getStage(id)?.name}`).join('、')}
                {r.impactLinks.map((l) => (
                  <span key={l.stageId} className="text-muted-foreground block">
                    → 工程{getStage(l.stageId)?.order} {getStage(l.stageId)?.name}（{certaintyLabel[l.certainty]}）
                  </span>
                ))}
              </TableCell>
              <TableCell>
                <div className="flex flex-col items-start gap-1">
                  {getRiskEvidenceStages(r.id).length === 0 ? (
                    <Missing>根拠未確認</Missing>
                  ) : (
                    getRiskEvidenceStages(r.id).map((e) => <EvidenceStageBadge key={e} value={e} />)
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col items-start gap-1">
                  <RecognitionBadge value={r.recognition} />
                  <ProgressBadge value={r.progress} />
                  <ResidualBadge value={r.residual.state} />
                </div>
              </TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-muted-foreground py-6 text-center">
                この絞り込みに該当するリスクはありません。
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
