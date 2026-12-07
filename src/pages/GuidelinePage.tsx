/*
 * S10 設計指針詳細。閲覧専用。設計の可否判定や必須規則としての強制適用はしない。
 * 工程への明示的な対応記録（StageGuidelineLink）と、トピックを共有するだけの課題は分けて示す。
 */
import { Link, useParams } from 'react-router-dom';
import { EvidenceRefs } from '@/components/status';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Card, CardContent } from '@/components/ui/card';
import { getCategory, getGuidelineDetail, getRisk } from '@/data/repository';
import { AuthorityBadges, issuePath, SectionTitle, SourceList } from '@/features/knowledge/parts';
import { approvalLabel, operationTypeLabel, stageGuidelineRelationLabel, topicIssueRelationLabel } from '@/domain/labels';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function GuidelinePage() {
  const { guidelineId = '' } = useParams();
  const view = getGuidelineDetail(guidelineId);
  if (!view) return <NotFoundPage />;
  const { guideline: g, topics, explicitRecords, topicSharedIssues, sources } = view;
  const mainTopic = topics[0];
  const category = mainTopic && getCategory(mainTopic.primaryCategoryId);

  return (
    <div className="mx-auto max-w-5xl space-y-6 py-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/knowledge">設計ナレッジ</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          {category && (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to={`/knowledge?category=${category.id}`}>{category.title}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          )}
          {mainTopic && (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to={`/knowledge/topics/${mainTopic.id}`}>{mainTopic.title}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          )}
          <BreadcrumbItem>
            <BreadcrumbPage>{g.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="space-y-2" data-testid="guideline-detail" data-guideline-id={g.id}>
        <p className="text-muted-foreground text-xs">
          設計上の確認観点<span className="mx-1">·</span>
          <span className="font-mono">{g.id}</span>
        </p>
        <h1 className="text-2xl font-bold tracking-tight">{g.title}</h1>
        <AuthorityBadges authority={g.authority} />
        <Alert variant="caution">
          <AlertDescription>
            参考用の確認観点です（承認状態：{approvalLabel[g.authority.approval]}）。設計の可否を判定するものでも、必ず守る規則でもありません。
          </AlertDescription>
        </Alert>
      </header>

      <Card className="py-5">
        <CardContent className="px-5">
          <dl className="grid gap-x-6 gap-y-4 text-sm md:grid-cols-[9rem_minmax(0,1fr)]">
            <dt className="font-semibold">確認する内容</dt>
            <dd className="text-base">{g.checkPoint}</dd>
            <dt className="font-semibold">なぜ必要か</dt>
            <dd>{g.rationale}</dd>
            <dt className="font-semibold">確認方法の候補</dt>
            <dd>
              <ul className="list-disc space-y-0.5 pl-5">
                {g.checkMethods.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </dd>
            <dt className="font-semibold">想定する工程</dt>
            <dd className="flex flex-wrap gap-1.5">
              {g.operationTypes.map((o) => (
                <Badge key={o} variant="outline" className="font-normal">
                  {operationTypeLabel[o]}
                </Badge>
              ))}
            </dd>
            <dt className="font-semibold">適用条件</dt>
            <dd>{g.applicability}</dd>
            <dt className="font-semibold">限界・例外</dt>
            <dd className="text-caution">{g.limitations}</dd>
            <dt className="font-semibold">知識の位置づけ</dt>
            <dd className="text-muted-foreground">{g.authority.scopeNote}</dd>
          </dl>
        </CardContent>
      </Card>

      <section aria-labelledby="r-h" data-testid="guideline-records">
        <SectionTitle note="この観点に明示的に対応づけた案件工程の記録です。記録があっても、検討済み・解決済みとは限りません。">
          <span id="r-h">案件での対応記録</span>
        </SectionTitle>
        {explicitRecords.length === 0 ? (
          <p className="text-muted-foreground rounded-lg border border-dashed px-4 py-3 text-sm">
            デモデータ内に、この観点へ対応づけた案件記録はありません（未検討という意味ではありません）。
          </p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {explicitRecords.map(({ link, stage, project, issues }) => (
              <li key={`${link.stageId}-${link.guidelineId}`} className="grid gap-2 px-4 py-3 md:grid-cols-[12rem_minmax(0,1fr)]" data-record-stage-id={stage.id}>
                <div className="text-sm">
                  <Link
                    to={`/projects/${project.id}?stage=${stage.id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {project.id}・工程{stage.order} {stage.name}
                  </Link>
                  <p className="text-muted-foreground text-xs">{project.title}</p>
                </div>
                <div className="space-y-1 text-sm">
                  <Badge variant={link.relation === 'attention_record' ? 'secondary' : 'outline'} className="font-normal">
                    {stageGuidelineRelationLabel[link.relation]}
                  </Badge>
                  <p>
                    {issues.map((i) => (
                      <Link key={i.id} to={issuePath(i)} className="mr-2 font-medium underline-offset-4 hover:underline">
                        {getRisk(i.riskIds[0])?.title ?? i.title}
                      </Link>
                    ))}
                  </p>
                  <p className="text-muted-foreground">
                    {link.explanation} <EvidenceRefs refs={link.sourceRefs} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
        {topicSharedIssues.length > 0 && (
          <div className="mt-4" data-testid="topic-shared-issues">
            <h3 className="text-sm font-semibold">トピックが共通するだけの課題（この観点への対応記録ではない）</h3>
            <ul className="text-muted-foreground mt-1 space-y-1 text-sm">
              {topicSharedIssues.map(({ issue, link, project }) => (
                <li key={issue.id}>
                  <Link to={issuePath(issue)} className="text-foreground underline-offset-4 hover:underline">
                    {project.id} {getRisk(issue.riskIds[0])?.title ?? issue.title}
                  </Link>
                  （{topicIssueRelationLabel[link.relation]}）
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="k-h">
        <SectionTitle note="この観点の背景にある基礎知識です。">
          <span id="k-h">関連トピック</span>
        </SectionTitle>
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <Link key={t.id} to={`/knowledge/topics/${t.id}`} className="hover:bg-accent rounded-md border px-3 py-1.5 text-sm">
              {t.title}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="src-h">
        <SectionTitle note="この観点の説明は本アプリ用の要約です。">
          <span id="src-h">根拠・出典</span>
        </SectionTitle>
        <SourceList sources={sources} />
      </section>
    </div>
  );
}
