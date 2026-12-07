/*
 * S09 トピック詳細。読む順番：概要と主要図 → 原理・影響因子・説明の範囲 → 設計上の確認観点 → 関連案件 → 原資料 → 関連トピック。
 * 関連案件は手動定義の関連（TopicIssueLink）であり、因果の実証や指針への適合を意味しない。
 */
import { ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { FigureView } from '@/components/FigureView';
import { EvidenceRefs } from '@/components/status';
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
import { getRisk, getTopicDetail } from '@/data/repository';
import { AuthorityBadges, issuePath, KnowledgeTree, SectionTitle, SourceList } from '@/features/knowledge/parts';
import { topicIssueRelationLabel } from '@/domain/labels';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function TopicPage() {
  const { topicId = '' } = useParams();
  const view = getTopicDetail(topicId);
  if (!view) return <NotFoundPage />;
  const { topic, primaryCategory, relatedCategories, guidelines, relatedIssues, relatedTopics, sources, figures } = view;

  return (
    <div className="space-y-6 py-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/knowledge">設計ナレッジ</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          {primaryCategory && (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to={`/knowledge?category=${primaryCategory.id}`}>{primaryCategory.title}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          )}
          <BreadcrumbItem>
            <BreadcrumbPage>{topic.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="hidden lg:sticky lg:top-20 lg:block lg:self-start">
          <KnowledgeTree categoryId={topic.primaryCategoryId} topicId={topic.id} />
        </aside>

        <article className="min-w-0 space-y-8" data-testid="topic-detail" data-topic-id={topic.id}>
          <header className="space-y-2">
            <p className="text-muted-foreground text-xs">
              基礎・体系知識<span className="mx-1">·</span>
              <span className="font-mono">{topic.id}</span>
              {relatedCategories.length > 0 && <>（関連分類：{relatedCategories.map((c) => c.title).join('、')}）</>}
            </p>
            <h1 className="text-2xl font-bold tracking-tight">{topic.title}</h1>
            <p className="text-lg">{topic.summary}</p>
            <AuthorityBadges authority={topic.authority} />
          </header>

          <Card className="py-5">
            <CardContent className="grid gap-6 px-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              <div>
                {figures[0] && <FigureView figure={figures[0]} hideMarkers frameClassName="border bg-white" />}
              </div>
              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="mb-1 font-semibold">原理</dt>
                  <dd className="leading-relaxed">{topic.principle}</dd>
                </div>
                <div>
                  <dt className="mb-1 font-semibold">影響因子</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {topic.factors.map((f) => (
                      <Badge key={f} variant="outline" className="font-normal">
                        {f}
                      </Badge>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 font-semibold">説明の範囲</dt>
                  <dd className="text-muted-foreground">{topic.scopeNote}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <section aria-labelledby="g-h" data-testid="topic-guidelines">
            <SectionTitle note="何を確認・考慮すべきかの参考観点です。必須規則や合否判定ではありません。">
              <span id="g-h">設計上の確認観点</span>
            </SectionTitle>
            {guidelines.length === 0 ? (
              <p className="text-muted-foreground text-sm">このトピックに対応づけた確認観点はありません。</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {guidelines.map((g) => (
                  <li key={g.id}>
                    <Card className="hover:border-primary/40 relative h-full gap-2 py-4 transition-colors" data-guideline-id={g.id}>
                      <CardContent className="space-y-1.5 px-4">
                        <p className="text-muted-foreground font-mono text-xs">{g.id}</p>
                        <h3 className="font-semibold">
                          <Link to={`/knowledge/guidelines/${g.id}`} className="after:absolute after:inset-0 hover:underline">
                            {g.title}
                          </Link>
                        </h3>
                        <p className="text-sm">{g.checkPoint}</p>
                        <p className="text-primary flex items-center gap-1 text-xs">
                          指針の詳細 <ArrowRight className="size-3" />
                        </p>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="c-h" data-testid="topic-cases">
            <SectionTitle note="手動で関連づけた案件の検討記録です。関連があることは、因果が実証されたことを意味しません。">
              <span id="c-h">関連案件（実際にどう検討したか）</span>
            </SectionTitle>
            {relatedIssues.length === 0 ? (
              <Card className="border-dashed py-4">
                <CardContent className="text-muted-foreground px-5 text-sm" data-testid="no-related-cases">
                  登録済みの関連案件なし。このトピックは学習情報として参照できます。
                </CardContent>
              </Card>
            ) : (
              <ul className="divide-y rounded-lg border">
                {relatedIssues.map(({ link, issue, project, stages }) => {
                  const risk = getRisk(issue.riskIds[0]);
                  return (
                    <li key={issue.id} className="grid gap-2 px-4 py-3 md:grid-cols-[12rem_minmax(0,1fr)]" data-related-issue-id={issue.id}>
                      <div className="text-sm">
                        <p className="font-medium">{project.title}</p>
                        <p className="text-muted-foreground text-xs">
                          {project.id}・{stages.map((s) => `工程${s.order} ${s.name}`).join('、')}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">{topicIssueRelationLabel[link.relation]}</Badge>
                          <Link to={issuePath(issue)} className="font-medium underline-offset-4 hover:underline">
                            {risk?.title ?? issue.title}
                          </Link>
                          <span className="text-muted-foreground font-mono text-xs">{issue.id}</span>
                        </div>
                        <p className="text-muted-foreground text-sm">
                          {link.explanation} <EvidenceRefs refs={link.sourceRefs} />
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="s-h">
            <SectionTitle note="上の説明は本アプリ用の要約です。原文は資料の該当ページで確認できます。">
              <span id="s-h">原資料</span>
            </SectionTitle>
            <SourceList sources={sources} />
          </section>

          {relatedTopics.length > 0 && (
            <section aria-labelledby="t-h">
              <SectionTitle>
                <span id="t-h">関連トピック</span>
              </SectionTitle>
              <div className="flex flex-wrap gap-2">
                {relatedTopics.map((t) => (
                  <Link
                    key={t.id}
                    to={`/knowledge/topics/${t.id}`}
                    className="hover:bg-accent rounded-md border px-3 py-1.5 text-sm"
                  >
                    {t.title}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>
    </div>
  );
}
