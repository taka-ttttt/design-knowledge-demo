import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EvidenceRefs, EvidenceStageBadge } from '@/components/status';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { getRisk } from '@/data/repository';
import { outcomeLabel } from '@/domain/labels';
import type { Issue, Outcome } from '@/domain/types';
import { SectionHeading } from './SectionHeading';

const outcomeVariant: Record<Outcome, 'default' | 'outline' | 'caution' | 'muted'> = {
  adopted: 'default',
  rejected: 'outline',
  on_hold: 'caution',
  not_recorded: 'muted',
};

/** 3. 設計判断：何を比べ、どれを選び、なぜか。どこまで確かめたか */
export function DecisionsSection({ issues, onSelectRisk }: { issues: Issue[]; onSelectRisk: (riskId: string) => void }) {
  return (
    <section id="decisions" aria-labelledby="decisions-h" className="scroll-mt-28">
      <SectionHeading id="decisions-h" step={3} title="設計判断" lead="リスクに対して何を比べ、どれを選び、なぜそうしたか。どこまで確かめたか。" />
      <div className="grid gap-5">
        {issues.map((issue) => (
          <DecisionCard key={issue.id} issue={issue} onSelectRisk={onSelectRisk} />
        ))}
      </div>
    </section>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-muted-foreground mb-1.5 text-xs font-semibold">{title}</h4>
      {children}
    </div>
  );
}

function DecisionCard({ issue, onSelectRisk }: { issue: Issue; onSelectRisk: (riskId: string) => void }) {
  const decision = issue.decisions[0];
  return (
    <Card id={`decision-${issue.id}`} data-issue-id={issue.id} className="scroll-mt-28 gap-5 py-5">
      <CardHeader className="px-5">
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="font-mono">{issue.id}</span>
          {issue.riskIds.map((id) => (
            <button key={id} type="button" className="hover:text-primary underline-offset-2 hover:underline" onClick={() => onSelectRisk(id)}>
              対象リスク：{id} {getRisk(id)?.title}
            </button>
          ))}
        </div>
        <h3 className="text-lg font-bold">{issue.title}</h3>
        <p className="text-muted-foreground text-sm">{issue.question}</p>
      </CardHeader>
      <CardContent className="grid gap-6 px-5 lg:grid-cols-2">
        <Block title="比べた案">
          {issue.alternatives.length === 0 ? (
            <p className="text-muted-foreground text-sm">{issue.alternativesNote ?? '比較した案の記録はありません。'}</p>
          ) : (
            <ul className="space-y-2">
              {issue.alternatives.map((a) => (
                <li key={a.id} className={a.outcome === 'adopted' ? 'border-primary/40 bg-accent/40 rounded-lg border p-3' : 'rounded-lg border p-3'}>
                  <div className="flex items-center gap-2">
                    <Badge variant={outcomeVariant[a.outcome]}>{outcomeLabel[a.outcome]}</Badge>
                    <span className="font-semibold">{a.name}</span>
                  </div>
                  <p className="text-muted-foreground mt-1 text-sm">{a.intent}</p>
                </li>
              ))}
              {issue.alternativesNote && <li className="text-muted-foreground text-xs">{issue.alternativesNote}</li>}
            </ul>
          )}
        </Block>
        <div className="space-y-5">
          <Block title="判断と理由">
            {decision ? (
              <>
                <p className="text-[15px]">{decision.reason}</p>
                {decision.prioritized.length > 0 && (
                  <p className="text-muted-foreground mt-1 text-sm">優先したこと：{decision.prioritized.join('、')}</p>
                )}
                <EvidenceRefs refs={decision.sourceRefs} className="mt-1" />
              </>
            ) : (
              <p className="text-muted-foreground text-sm">{issue.resultSummary}</p>
            )}
          </Block>
          <Block title="どう確かめたか">
            <ul className="space-y-2">
              {issue.evaluations.map((ev) => (
                <li key={ev.id} className="text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <EvidenceStageBadge value={ev.evidenceStage} />
                    <span className="font-medium">{ev.method}</span>
                  </div>
                  <p className="mt-1">{ev.result}</p>
                </li>
              ))}
            </ul>
          </Block>
          {issue.unknowns.length > 0 && (
            <Block title="確かめていないこと">
              <p className="text-sm">{issue.unknowns.join('、')}</p>
            </Block>
          )}
        </div>
      </CardContent>
      <CardFooter className="px-5">
        <Button asChild variant="outline" size="sm">
          <Link to={`/issues/${issue.id}`}>
            検討の経緯と根拠資料を見る
            <ArrowRight />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
