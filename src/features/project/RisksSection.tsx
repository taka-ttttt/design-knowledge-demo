import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FigureView } from '@/components/FigureView';
import { recognitionSymbol } from '@/components/status';
import { Card } from '@/components/ui/card';
import { getFigure, getIssue, getStage, type RiskMapView } from '@/data/repository';
import { recognitionLabel } from '@/domain/labels';
import type { Risk } from '@/domain/types';
import { SectionHeading } from './SectionHeading';

/** リスクのサムネイル：対応する検討課題の図、なければ着目工程の図 */
export function riskThumbnail(risk: Risk) {
  const issueFig = risk.issueIds.flatMap((id) => getIssue(id)?.figureIds ?? []).map(getFigure).find(Boolean);
  if (issueFig) return issueFig;
  return risk.attentionStageIds.flatMap((id) => getStage(id)?.figureIds ?? []).map(getFigure).find(Boolean);
}

/** 採用した案（判断の要約）。詳細は詳細ページで示す */
export function decisionHeadline(risk: Risk): string {
  for (const id of risk.issueIds) {
    const issue = getIssue(id);
    const adopted = issue?.alternatives.find((a) => a.outcome === 'adopted');
    if (adopted) return `採用：${adopted.name}`;
    if (issue?.alternatives.some((a) => a.outcome === 'on_hold')) return '判断保留';
  }
  return '判断の記録なし';
}

/** 3. リスクと設計判断：一覧はタイトル・サムネイル・概要だけ。判断の中身は詳細ページへ */
export function RisksSection({ map }: { map: RiskMapView }) {
  const { project } = map;
  return (
    <section id="risks" aria-labelledby="risks-h" className="scroll-mt-28">
      <SectionHeading
        id="risks-h"
        step={3}
        title="リスクと設計判断"
        lead="気にしたリスクごとに、何を比べてどう決めたか。カードを開くと判断の理由と検証の中身を読めます。"
      />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {map.risks.map((r) => {
          const fig = riskThumbnail(r);
          const stage = getStage(r.attentionStageIds[0]);
          return (
            <li key={r.id}>
              <Card data-risk-card={r.id} className="hover:border-primary/60 group relative h-full gap-0 overflow-hidden py-0 transition-colors">
                {fig && <FigureView figure={fig} hideMarkers caption={false} frameClassName="rounded-none border-b" />}
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <p className="text-muted-foreground flex items-center gap-2 text-xs">
                    <span className="font-mono">{r.id}</span>
                    <span>
                      <span aria-hidden="true">{recognitionSymbol[r.recognition]} </span>
                      {recognitionLabel[r.recognition]}
                    </span>
                    {stage && <span>工程{stage.order} {stage.name}</span>}
                  </p>
                  <h3 className="font-bold leading-snug">
                    <Link
                      to={`/projects/${project.id}/risks/${r.id}`}
                      className="after:absolute after:inset-0 focus-visible:underline"
                    >
                      {r.title}
                    </Link>
                  </h3>
                  <p className="text-muted-foreground text-sm">{r.phenomenon}</p>
                  <p className="mt-auto flex items-center justify-between gap-2 pt-1 text-sm font-medium">
                    <span>{decisionHeadline(r)}</span>
                    <ArrowRight className="text-muted-foreground group-hover:text-primary size-4 shrink-0" aria-hidden="true" />
                  </p>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
