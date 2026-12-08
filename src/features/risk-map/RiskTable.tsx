import { EvidenceStageBadge, Missing, ProgressBadge, RecognitionBadge, ResidualBadge } from '@/components/status';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getPart, getRiskEvidenceStages, getStage, type RiskMapView } from '@/data/repository';
import { certaintyLabel } from '@/domain/labels';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { matchesFilter, type Selection } from './selection';

/** リスク一覧（表）。絞り込みはマップと共有。各行から直接リスク詳細（設計判断）へ移る */
export function RiskTable({ map, selection }: { map: RiskMapView; selection: Selection }) {
  const rows = map.risks.filter((r) => matchesFilter(r, selection.filter));
  const detail = (riskId: string) => `/projects/${map.project.id}/risks/${riskId}`;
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
            <TableHead className="pr-4">
              <span className="sr-only">詳細</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id} data-risk-row={r.id}>
              <TableCell className="w-[24%] pl-4">
                <span className="text-muted-foreground block font-mono text-xs">{r.id}</span>
                <Link to={detail(r.id)} className="font-semibold underline-offset-4 hover:underline">
                  {r.title}
                </Link>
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
              <TableCell className="pr-4 text-right">
                <Button asChild size="sm" variant="outline">
                  <Link to={detail(r.id)} data-testid="risk-detail-link">
                    詳細を見る
                    <ArrowRight />
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-muted-foreground py-6 text-center">
                この絞り込みに該当するリスクはありません。
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
