/*
 * S04 の「関連する基礎知識・確認観点」。個別課題から一般知識へ渡る入口。
 * 関連は手動定義で、因果の実証や指針への適合を意味しない。指針は「工程への明示的な対応記録」と「トピック経由」を分ける。
 */
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getRelatedKnowledge, getStage, getTopic } from '@/data/repository';
import { AuthorityBadges } from '@/features/knowledge/parts';
import { stageGuidelineRelationLabel, topicIssueRelationLabel } from '@/domain/labels';
import type { Issue } from '@/domain/types';

export function RelatedKnowledge({ issues }: { issues: Issue[] }) {
  const views = issues.map((i) => ({ issue: i, view: getRelatedKnowledge(i.id) }));
  const topics = views.flatMap(({ view }) => view.topics);
  const guidelines = views.flatMap(({ view }) => view.guidelines).filter((g, idx, all) => all.findIndex((x) => x.guideline.id === g.guideline.id) === idx);
  if (topics.length === 0 && guidelines.length === 0) {
    return <p className="text-muted-foreground text-sm">この課題に関連づけた基礎知識・確認観点は登録されていません。</p>;
  }
  return (
    <div className="grid gap-4 md:grid-cols-2" data-testid="related-knowledge">
      <Card className="gap-3 py-5">
        <CardContent className="space-y-3 px-5">
          <h3 className="font-semibold">基礎知識（なぜ起きるか）</h3>
          {topics.length === 0 && <p className="text-muted-foreground text-sm">関連づけたトピックはありません。</p>}
          <ul className="space-y-3">
            {topics.map(({ topic, link }) => (
              <li key={topic.id} data-related-topic-id={topic.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/knowledge/topics/${topic.id}`} className="font-medium underline-offset-4 hover:underline">
                    {topic.title}
                  </Link>
                  <Badge variant="secondary">{topicIssueRelationLabel[link.relation]}</Badge>
                </div>
                <p className="text-muted-foreground mt-0.5 text-sm">{link.explanation}</p>
                <AuthorityBadges authority={topic.authority} className="mt-1 [&_[data-slot=badge]]:text-[11px]" />
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Card className="gap-3 py-5">
        <CardContent className="space-y-3 px-5">
          <h3 className="font-semibold">設計上の確認観点（何を確認するか）</h3>
          <ul className="space-y-3">
            {guidelines.map(({ guideline: g, viaTopicIds, explicitStageLinks }) => (
              <li key={g.id} data-related-guideline-id={g.id}>
                <Link to={`/knowledge/guidelines/${g.id}`} className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline">
                  {g.title}
                  <ArrowRight className="size-3.5" />
                </Link>
                <p className="text-muted-foreground mt-0.5 text-sm">{g.checkPoint}</p>
                <p className="mt-1 text-xs">
                  {explicitStageLinks.length > 0 ? (
                    explicitStageLinks.map((l) => {
                      const st = getStage(l.stageId);
                      return (
                        <span key={l.stageId} className="mr-2 block">
                          この課題への対応記録：工程{st?.order} {st?.name}（{stageGuidelineRelationLabel[l.relation]}）
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-muted-foreground">
                      トピック（{viaTopicIds.map((t) => getTopic(t)?.title).join('、')}）経由の関連。この観点への対応記録ではありません。
                    </span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
