/*
 * リスク詳細ページの簡易工程マップ。案件の全工程を並べ、このリスクの着目工程と影響先を強調する。
 * 工程を押すと、案件ページの工程マップでその工程を開く。
 */
import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { FigureView } from '@/components/FigureView';
import { getFigure, getStages } from '@/data/repository';
import { certaintyLabel } from '@/domain/labels';
import type { Risk } from '@/domain/types';
import { cn } from '@/lib/utils';

export function RiskProcessStrip({ risk }: { risk: Risk }) {
  const stages = getStages(risk.projectId);
  const impactOf = (stageId: string) => risk.impactLinks.find((l) => l.stageId === stageId);
  return (
    <div data-testid="risk-process-strip">
      <ol className="flex items-stretch gap-1 overflow-x-auto pb-1">
        {stages.map((s, i) => {
          const attention = risk.attentionStageIds.includes(s.id);
          const impact = impactOf(s.id);
          const fig = s.figureIds[0] ? getFigure(s.figureIds[0]) : undefined;
          return (
            <Fragment key={s.id}>
              {i > 0 && (
                <li aria-hidden="true" className="text-muted-foreground flex shrink-0 items-center">
                  <ChevronRight className="size-4" />
                </li>
              )}
              <li className="min-w-[8.5rem] flex-1" data-strip-stage-id={s.id} data-role={attention ? 'attention' : impact ? 'impact' : 'other'}>
                <Link
                  to={`/projects/${risk.projectId}?stage=${s.id}`}
                  className={cn(
                    'bg-card flex h-full flex-col rounded-lg border p-2 transition-colors',
                    attention && 'border-primary ring-primary/30 ring-2',
                    impact && 'border-primary border-dashed',
                    !attention && !impact && 'opacity-55 hover:opacity-100',
                  )}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold">
                      工程{s.order} {s.name}
                    </span>
                  </span>
                  {fig && <FigureView figure={fig} hideMarkers caption={false} className="mt-1" frameClassName="border-0" />}
                  <span className="mt-auto pt-1">
                    {attention && (
                      <span className="bg-primary text-primary-foreground rounded px-1.5 text-[11px] leading-5 font-semibold">ここで着目</span>
                    )}
                    {impact && (
                      <span className="border-primary text-primary rounded border border-dashed px-1.5 text-[11px] leading-[18px] font-semibold">
                        影響先（{certaintyLabel[impact.certainty]}）
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            </Fragment>
          );
        })}
      </ol>
      {risk.impactLinks.length > 0 ? (
        <ul className="text-muted-foreground mt-2 space-y-0.5 text-sm">
          {risk.impactLinks.map((l) => {
            const s = stages.find((x) => x.id === l.stageId);
            return (
              <li key={l.stageId}>
                → 工程{s?.order} {s?.name}への影響：{l.explanation}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-2 text-sm">他工程への影響の記録はありません。</p>
      )}
    </div>
  );
}
