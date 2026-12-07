/*
 * S08 設計ナレッジ・体系目次。左に分類ツリー、右に選択分類の概要とトピック一覧。
 * 分類の選択は URL（?category=）に持ち、戻る操作で復元する。
 */
import { BookOpen } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { FigureView } from '@/components/FigureView';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getFigure, guidelinesForTopic, listKnowledgeCategories, listRelatedTopics, listTopics } from '@/data/repository';
import { KnowledgeTree, topicCounts } from '@/features/knowledge/parts';
import type { KnowledgeTopic } from '@/domain/types';

export function KnowledgePage() {
  const [params] = useSearchParams();
  const cats = listKnowledgeCategories();
  const category = cats.find((c) => c.id === params.get('category')) ?? cats[0];
  const own = listTopics(category.id);
  const related = listRelatedTopics(category.id);

  return (
    <div className="space-y-6 py-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">設計ナレッジ</h1>
        <p className="text-muted-foreground max-w-3xl text-sm">
          加工現象の基礎（なぜ起きるか）と、設計時の確認観点（何を確認するか）を分類ごとにまとめています。各トピックから、実際の案件でどう検討したかへたどれます。
        </p>
        <Alert variant="caution" className="max-w-3xl">
          <AlertDescription>
            すべて架空の模擬教材・未承認の参考指針です。網羅的な教科書や正式な社内基準ではありません。
          </AlertDescription>
        </Alert>
      </header>

      <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <KnowledgeTree categoryId={category.id} />
        </aside>

        <section aria-labelledby="cat-h" className="min-w-0 space-y-5" data-testid="category-panel" data-category={category.id}>
          <div>
            <h2 id="cat-h" className="text-xl font-semibold">
              {category.title}
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">{category.summary}</p>
          </div>

          {category.status === 'not_prepared' || own.length === 0 ? (
            <Card className="border-dashed py-6">
              <CardContent className="text-muted-foreground px-6 text-sm">
                この分類のトピックはまだ整備されていません。分類が空であることは、知識が存在しないことを意味しません。
              </CardContent>
            </Card>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {own.map((t) => (
                <li key={t.id}>
                  <TopicCard topic={t} />
                </li>
              ))}
            </ul>
          )}

          {related.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold">関連分類としてこの分類にも関わるトピック</h3>
              <ul className="divide-y rounded-lg border text-sm">
                {related.map((t) => {
                  const primary = cats.find((c) => c.id === t.primaryCategoryId);
                  return (
                    <li key={t.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5" data-related-topic-id={t.id}>
                      <Link to={`/knowledge/topics/${t.id}`} className="font-medium underline-offset-4 hover:underline">
                        {t.title}
                      </Link>
                      <span className="text-muted-foreground text-xs">主分類：{primary?.title}（内容は主分類で管理）</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function TopicCard({ topic }: { topic: KnowledgeTopic }) {
  const fig = topic.figureIds[0] ? getFigure(topic.figureIds[0]) : undefined;
  const counts = topicCounts(topic.id, guidelinesForTopic(topic.id).length);
  return (
    <Card className="hover:border-primary/40 relative h-full gap-3 py-4 transition-colors" data-topic-id={topic.id}>
      {fig && (
        <div className="px-4">
          <FigureView figure={fig} hideMarkers caption={false} frameClassName="border bg-muted/30" />
        </div>
      )}
      <CardContent className="space-y-2 px-4">
        <h3 className="font-semibold">
          <Link to={`/knowledge/topics/${topic.id}`} className="after:absolute after:inset-0 hover:underline">
            {topic.title}
          </Link>
        </h3>
        <p className="text-muted-foreground text-sm">{topic.summary}</p>
        <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
          <Badge variant="outline" className="font-normal">
            確認観点 {counts.guidelineCount}件
          </Badge>
          {counts.projectCount > 0 ? (
            <Badge variant="outline" className="font-normal">
              関連案件 {counts.projectCount}件
            </Badge>
          ) : (
            <Badge variant="muted">関連案件 未登録</Badge>
          )}
          {topic.sourceRefs.length > 0 ? (
            <Badge variant="outline" className="font-normal">
              <BookOpen />
              原資料あり
            </Badge>
          ) : (
            <Badge variant="muted">原資料なし</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
