import { ArrowLeft, ArrowRight, Map as MapIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { FigureView } from '@/components/FigureView';
import {
  EvidenceRefs,
  EvidenceStageBadge,
  Missing,
  ProgressBadge,
  RecognitionBadge,
  ResidualBadge,
} from '@/components/status';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { RelatedKnowledge } from '@/features/knowledge/RelatedKnowledge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getCondition, getIssue, getPart, getProject, getProjectRisks, getRisk, getStage } from '@/data/repository';
import { certaintyLabel, eventKindLabel, hypothesisStatusLabel, outcomeLabel } from '@/domain/labels';
import type { Issue, Outcome } from '@/domain/types';
import { riskThumbnail } from '@/features/project/RisksSection';

const outcomeVariant: Record<Outcome, 'default' | 'outline' | 'caution' | 'muted'> = {
  adopted: 'default',
  rejected: 'outline',
  on_hold: 'caution',
  not_recorded: 'muted',
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3.5 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-muted-foreground text-sm font-medium">{label}</dt>
      <dd className="text-[15px]">{children}</dd>
    </div>
  );
}

function H2({ id, children, lead }: { id?: string; children: ReactNode; lead?: string }) {
  return (
    <div className="mb-4">
      <h2 id={id} className="scroll-mt-24 text-xl font-bold tracking-tight">
        {children}
      </h2>
      {lead && <p className="text-muted-foreground mt-0.5 text-sm">{lead}</p>}
    </div>
  );
}

/**
 * リスクと設計判断の詳細（S04 検討課題詳細を内包）。
 * 読む順番：何が起きうるか → なぜ気にしたか → どこに効くか → 何を比べてどう決めたか → どう確かめたか → 残っていること。
 */
export function RiskDetailPage() {
  const { projectId = '', riskId = '' } = useParams();
  const project = getProject(projectId);
  const risk = getRisk(riskId);
  if (!project || !risk || risk.projectId !== project.id) {
    return (
      <section role="alert" className="mx-auto max-w-xl py-16 text-center">
        <h1 className="text-2xl font-bold">リスクが見つかりません</h1>
        <p className="text-muted-foreground mt-2">「{riskId}」に該当するリスクはこの案件にありません。</p>
        <Button asChild variant="outline" className="mt-6">
          <Link to={project ? `/projects/${project.id}` : '/projects'}>案件に戻る</Link>
        </Button>
      </section>
    );
  }
  const risks = getProjectRisks(project.id);
  const idx = risks.findIndex((r) => r.id === risk.id);
  const prev = risks[idx - 1];
  const next = risks[idx + 1];
  const issues = risk.issueIds.map(getIssue).filter((i): i is Issue => !!i);
  const fig = riskThumbnail(risk);
  const requirements = project.background.requirements.filter((r) => r.riskIds.includes(risk.id));
  const mapLink = `/projects/${project.id}?risk=${risk.id}`;

  return (
    <div className="space-y-10">
      <div>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/projects">案件ライブラリ</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={`/projects/${project.id}`}>{project.title}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{risk.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <header className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-muted-foreground text-sm">
              リスクと設計判断・<span className="font-mono">{risk.id}</span>
            </p>
            <h1 className="mt-0.5 text-3xl font-bold tracking-tight">{risk.title}</h1>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <RecognitionBadge value={risk.recognition} />
              <ProgressBadge value={risk.progress} />
              <ResidualBadge value={risk.residual.state} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to={mapLink}>
                <MapIcon />
                工程マップで見る
              </Link>
            </Button>
          </div>
        </header>
      </div>

      {/* リスクの筋道 */}
      <section aria-labelledby="story-h" className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <h2 id="story-h" className="sr-only">
          リスクの内容
        </h2>
        {fig && (
          <Card className="self-start py-4">
            <CardContent className="px-4">
              <FigureView figure={fig} frameClassName="border" highlightPartIds={risk.partIds} />
            </CardContent>
          </Card>
        )}
        <dl className="divide-y">
          <Row label="何が起きうるか">
            <p>{risk.phenomenon}</p>
            <p className="text-muted-foreground mt-1 text-sm">対象部位：{risk.partIds.map((id) => getPart(id)?.label ?? id).join('、')}</p>
          </Row>
          <Row label="なぜ気にしたか">
            <p>{risk.rationale}</p>
            {requirements.length > 0 && (
              <p className="text-muted-foreground mt-1 text-sm">損なうおそれのある要求：{requirements.map((r) => r.item).join('、')}</p>
            )}
            <Link
              to={`/projects/${project.id}`}
              state={{ scrollTo: 'about' }}
              className="text-primary mt-1 inline-block text-sm underline-offset-4 hover:underline"
              data-testid="premise-link"
            >
              この端子の目標形状と要求仕様を見る
            </Link>
            <EvidenceRefs refs={risk.sourceRefs} className="mt-1.5" />
          </Row>
          <Row label="どこで生まれ、どこに効くか">
            <ul className="space-y-2">
              {risk.attentionStageIds.map((id) => {
                const s = getStage(id);
                return (
                  <li key={id} className="flex gap-2">
                    <span className="bg-primary text-primary-foreground h-fit shrink-0 rounded px-1.5 text-xs leading-5 font-semibold">着目</span>
                    <Link to={`/projects/${project.id}?stage=${id}`} className="hover:text-primary underline-offset-2 hover:underline">
                      工程{s?.order} {s?.name}
                    </Link>
                  </li>
                );
              })}
              {risk.impactLinks.map((l) => {
                const s = getStage(l.stageId);
                return (
                  <li key={l.stageId} className="flex gap-2">
                    <span className="border-primary text-primary h-fit shrink-0 rounded border border-dashed px-1.5 text-xs leading-[18px] font-semibold">
                      影響先
                    </span>
                    <span>
                      <Link to={`/projects/${project.id}?stage=${l.stageId}`} className="hover:text-primary underline-offset-2 hover:underline">
                        工程{s?.order} {s?.name}
                      </Link>
                      <span className="text-muted-foreground">（{certaintyLabel[l.certainty]}）</span>
                      <span className="text-muted-foreground block text-sm">{l.explanation}</span>
                    </span>
                  </li>
                );
              })}
              {risk.impactLinks.length === 0 && <li className="text-muted-foreground text-sm">他工程への影響の記録はありません。</li>}
            </ul>
          </Row>
        </dl>
      </section>

      {/* 設計判断 */}
      {issues.length === 0 ? (
        <section>
          <H2>設計判断</H2>
          <p className="text-muted-foreground">このリスクに対応する検討課題の記録はありません。</p>
        </section>
      ) : (
        issues.map((issue) => <DecisionBlock key={issue.id} issue={issue} />)
      )}

      {/* 残っていること */}
      <section aria-labelledby="open-h">
        <H2 id="open-h" lead="対策を決めたことは、リスクが消えたことを意味しません。">
          残っていること
        </H2>
        <Card className="py-5">
          <CardContent className="grid gap-6 px-5 md:grid-cols-3">
            <div>
              <h3 className="text-muted-foreground mb-1.5 text-xs font-semibold">対策後の状態</h3>
              <ResidualBadge value={risk.residual.state} />
              <p className="mt-1.5 text-sm">{risk.residual.description}</p>
              <EvidenceRefs refs={risk.residual.sourceRefs} className="mt-1" />
            </div>
            <div>
              <h3 className="text-muted-foreground mb-1.5 text-xs font-semibold">確かめていないこと</h3>
              <ul className="list-disc space-y-0.5 pl-5 text-sm">
                {issues.flatMap((i) => i.unknowns).map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-muted-foreground mb-1.5 text-xs font-semibold">この判断を流用するときに確認すること</h3>
              <ul className="space-y-1 text-sm">
                {issues.flatMap((i) => i.reuseChecks).map((c) => (
                  <li key={c.check} className="flex gap-2">
                    <span className="text-muted-foreground" aria-hidden="true">
                      □
                    </span>
                    <span>
                      {c.check}
                      {(() => {
                        const cond = project.conditions.find((x) => x.key === c.conditionKey);
                        return cond ? <span className="text-muted-foreground text-xs">（この案件の{cond.label}：{cond.value === null ? '未記録' : `${cond.value}${cond.unit ? ` ${cond.unit}` : ''}`}）</span> : null;
                      })()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="knowledge-h">
        <H2 id="knowledge-h" lead="この検討の背景にある一般的な知識です。関連づけは手動で、因果の実証や指針への適合を意味しません。">
          関連する基礎知識・確認観点
        </H2>
        <RelatedKnowledge issues={issues} />
      </section>

      <nav aria-label="リスク間の移動" className="flex flex-wrap justify-between gap-3 border-t pt-6">
        {prev ? (
          <Button asChild variant="ghost">
            <Link to={`/projects/${project.id}/risks/${prev.id}`}>
              <ArrowLeft />
              {prev.id} {prev.title}
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {next && (
          <Button asChild variant="ghost">
            <Link to={`/projects/${project.id}/risks/${next.id}`}>
              {next.id} {next.title}
              <ArrowRight />
            </Link>
          </Button>
        )}
      </nav>
    </div>
  );
}

/** 1つの検討課題：問い → 比べた案 → 判断と理由 → どう確かめたか → 経緯 */
function DecisionBlock({ issue }: { issue: Issue }) {
  const decision = issue.decisions[0];
  return (
    <section id={`decision-${issue.id}`} data-issue-id={issue.id} aria-labelledby={`h-${issue.id}`} className="scroll-mt-24">
      <H2 id={`h-${issue.id}`} lead={issue.question}>
        設計判断：{issue.title}
      </H2>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="space-y-5">
          <Card className="gap-4 py-5" data-testid="alternatives">
            <CardHeader className="px-5">
              <h3 className="font-semibold">比べた案</h3>
            </CardHeader>
            <CardContent className="px-5">
              {issue.alternatives.length === 0 ? (
                <p className="text-sm">
                  <Missing>記録なし</Missing> <span className="text-muted-foreground">{issue.alternativesNote ?? '比較した案の記録はありません。'}</span>
                </p>
              ) : (
                <AlternativesTable issue={issue} />
              )}
              {issue.alternatives.length > 0 && issue.alternativesNote && <p className="text-muted-foreground mt-2 text-xs">{issue.alternativesNote}</p>}
            </CardContent>
          </Card>

          <Card className="gap-4 py-5">
            <CardHeader className="px-5">
              <h3 className="font-semibold">どう確かめたか</h3>
            </CardHeader>
            <CardContent className="space-y-4 px-5">
              {issue.evaluations.map((ev) => (
                <div key={ev.id} className="space-y-1.5 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <EvidenceStageBadge value={ev.evidenceStage} />
                    <span className="font-semibold">{ev.method}</span>
                  </div>
                  <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-1">
                    <dt className="text-muted-foreground">条件</dt>
                    <dd>{ev.conditions}</dd>
                    <dt className="text-muted-foreground">結果</dt>
                    <dd>{ev.result}</dd>
                    <dt className="text-muted-foreground">限界</dt>
                    <dd>{ev.limits}</dd>
                  </dl>
                  <EvidenceRefs refs={ev.sourceRefs} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="gap-3 py-5">
            <CardHeader className="px-5">
              <h3 className="font-semibold">判断と理由</h3>
            </CardHeader>
            <CardContent className="space-y-2 px-5">
              <p className="text-[15px]">{decision?.reason ?? issue.resultSummary}</p>
              {decision && decision.prioritized.length > 0 && (
                <p className="text-muted-foreground text-sm">優先したこと：{decision.prioritized.join('、')}</p>
              )}
              <p className="text-muted-foreground text-sm">判断時点：{decision?.date ?? '記録なし（順序のみ）'}</p>
              <p className="text-muted-foreground text-sm">なぜ重要か：{issue.importance}</p>
              <p className="text-muted-foreground text-sm">適用範囲：{issue.applicability}</p>
              {decision && <EvidenceRefs refs={decision.sourceRefs} />}
              {issue.conditionIds.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {issue.conditionIds.map((id) => {
                    const c = getCondition(id);
                    return c ? (
                      <Badge key={id} variant="secondary" className="font-normal">
                        {c.label}：{c.value === null ? '未記録' : `${c.value}${c.unit ? ` ${c.unit}` : ''}`}
                      </Badge>
                    ) : null;
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {issue.hypotheses.length > 0 && (
            <Card className="gap-3 py-5">
              <CardHeader className="px-5">
                <h3 className="font-semibold">原因についての仮説</h3>
              </CardHeader>
              <CardContent className="space-y-2 px-5 text-sm">
                {issue.hypotheses.map((h) => (
                  <div key={h.id}>
                    <p>{h.statement}</p>
                    <p className="text-muted-foreground text-xs">
                      {hypothesisStatusLabel[h.status]}・{h.basis}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card className="gap-3 py-5">
            <CardHeader className="px-5">
              <h3 className="font-semibold">検討の経緯</h3>
            </CardHeader>
            <CardContent className="px-5">
              <ol className="border-border relative space-y-3 border-l pl-4 text-sm">
                {[...issue.events]
                  .sort((a, b) => a.order - b.order)
                  .map((e) => (
                    <li key={e.id} className="relative">
                      <span className="bg-muted-foreground absolute top-2 -left-[19px] size-1.5 rounded-full" aria-hidden="true" />
                      <span className="text-muted-foreground text-xs">
                        {e.date ?? '日付記録なし'}・{eventKindLabel[e.kind]}
                      </span>
                      <p>{e.summary}</p>
                    </li>
                  ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

/** 案比較の表。列＝案、行＝比較項目。採用案を明示しつつ不採用案も同じ形で示す */
function AlternativesTable({ issue }: { issue: Issue }) {
  const alts = issue.alternatives;
  const evals = (ids: string[]) => issue.evaluations.filter((e) => ids.includes(e.id));
  const rows: { label: string; render: (a: Issue['alternatives'][number]) => ReactNode }[] = [
    { label: '狙い', render: (a) => a.intent },
    {
      label: '長所',
      render: (a) => (a.pros.length ? <ul className="space-y-0.5">{a.pros.map((p) => <li key={p}>＋ {p}</li>)}</ul> : <Missing>記録なし</Missing>),
    },
    {
      label: '短所',
      render: (a) => (a.cons.length ? <ul className="space-y-0.5">{a.cons.map((c) => <li key={c}>－ {c}</li>)}</ul> : <Missing>記録なし</Missing>),
    },
    {
      label: '評価',
      render: (a) =>
        evals(a.evaluationIds).length ? (
          <div className="space-y-1">
            {evals(a.evaluationIds).map((e) => (
              <div key={e.id} className="flex flex-wrap items-center gap-1.5">
                <EvidenceStageBadge value={e.evidenceStage} />
                <span>{e.method}</span>
              </div>
            ))}
          </div>
        ) : (
          <Missing>未評価</Missing>
        ),
    },
    { label: '採否', render: (a) => <Badge variant={outcomeVariant[a.outcome]}>{outcomeLabel[a.outcome]}</Badge> },
    { label: '採否の理由', render: (a) => a.decisionReason ?? <Missing>記録なし</Missing> },
    { label: '出典', render: (a) => <EvidenceRefs refs={a.sourceRefs} /> },
  ];
  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-24" />
          {alts.map((a) => (
            <TableHead key={a.id} className={a.outcome === 'adopted' ? 'bg-accent/60 text-foreground text-sm font-semibold whitespace-normal' : 'text-foreground text-sm font-semibold whitespace-normal'}>
              {a.name}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.label} className="hover:bg-transparent">
            <TableCell className="text-muted-foreground text-xs font-medium">{row.label}</TableCell>
            {alts.map((a) => (
              <TableCell key={a.id} className={a.outcome === 'adopted' ? 'bg-accent/30 text-sm whitespace-normal' : 'text-sm whitespace-normal'}>
                {row.render(a)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** 旧URL /issues/:issueId は、対応するリスクの詳細ページへ転送する */
export function IssueRedirect() {
  const { issueId = '' } = useParams();
  const issue = getIssue(issueId);
  if (!issue || !issue.riskIds[0]) {
    return (
      <section role="alert" className="mx-auto max-w-xl py-16 text-center">
        <h1 className="text-2xl font-bold">検討課題が見つかりません</h1>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/projects">案件ライブラリへ</Link>
        </Button>
      </section>
    );
  }
  return <Navigate to={`/projects/${issue.projectId}/risks/${issue.riskIds[0]}`} replace />;
}
