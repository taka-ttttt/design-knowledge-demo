/*
 * 設計ナレッジ（S08〜S10）で共通に使う部品：分類ツリー、知識属性バッジ、原資料一覧、課題へのリンク先。
 */
import { BookOpen, ChevronRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEvidencePreview } from '@/components/EvidencePreview';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTopicIssueRefs, listKnowledgeCategories, listTopics, type EvidenceView } from '@/data/repository';
import { approvalLabel, knowledgeKindLabel } from '@/domain/labels';
import type { Issue, KnowledgeAuthority } from '@/domain/types';
import { cn } from '@/lib/utils';

/** 課題（Issue）の詳細はリスク詳細ページに統合しているため、その課題の判断ブロックへ */
export function issuePath(issue: Issue): string {
  return `/projects/${issue.projectId}/risks/${issue.riskIds[0]}`;
}

/** 知識の権威性（種類・承認状態・版）。案件の検証段階（E0〜E4）とは別の軸 */
export function AuthorityBadges({ authority, className }: { authority: KnowledgeAuthority; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)} data-authority={authority.kind}>
      <Badge variant="secondary">{knowledgeKindLabel[authority.kind]}</Badge>
      <Badge variant="caution">{approvalLabel[authority.approval]}</Badge>
      <Badge variant="outline" className="font-normal">
        版 {authority.revision}
      </Badge>
    </div>
  );
}

/** 左の分類ツリー。主分類の下にトピックを並べる（関連分類には複製しない） */
export function KnowledgeTree({ categoryId, topicId }: { categoryId?: string; topicId?: string }) {
  return (
    <nav aria-label="知識の分類" className="space-y-1 text-sm" data-testid="knowledge-tree">
      {listKnowledgeCategories().map((c) => {
        const ts = listTopics(c.id);
        const activeCat = c.id === categoryId && !topicId;
        return (
          <div key={c.id}>
            <Link
              to={`/knowledge?category=${c.id}`}
              preventScrollReset
              data-category-id={c.id}
              aria-current={activeCat ? 'page' : undefined}
              className={cn(
                'hover:bg-accent flex items-center justify-between rounded-md px-2.5 py-1.5 font-medium',
                activeCat && 'bg-accent text-accent-foreground',
                c.status === 'not_prepared' && 'text-muted-foreground font-normal',
              )}
            >
              {c.title}
              {c.status === 'not_prepared' ? (
                <span className="text-xs font-normal">未整備</span>
              ) : (
                <span className="text-muted-foreground text-xs font-normal">{ts.length}</span>
              )}
            </Link>
            {ts.length > 0 && (
              <ul className="border-border ml-3 border-l pl-2">
                {ts.map((t) => (
                  <li key={t.id}>
                    <Link
                      to={`/knowledge/topics/${t.id}`}
                      aria-current={t.id === topicId ? 'page' : undefined}
                      className={cn(
                        'hover:bg-accent text-muted-foreground hover:text-foreground block rounded-md px-2 py-1',
                        t.id === topicId && 'bg-accent text-foreground font-medium',
                      )}
                    >
                      {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

/** 原資料の一覧。資料名・版・該当ページを示し、S05 ドロワーで該当ページを開く */
export function SourceList({ sources }: { sources: EvidenceView[] }) {
  const { open } = useEvidencePreview();
  if (sources.length === 0) return <p className="text-muted-foreground text-sm">原資料の参照は登録されていません。</p>;
  return (
    <ul className="divide-y rounded-lg border" data-testid="source-list">
      {sources.map((s) => (
        <li key={`${s.evidence.id}-${s.section?.id}`} className="flex flex-wrap items-center gap-3 px-4 py-3">
          <BookOpen className="text-muted-foreground size-4 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">
              <span className="text-muted-foreground mr-1.5 font-mono text-xs">{s.evidence.id}</span>
              {s.evidence.title}
            </p>
            <p className="text-muted-foreground text-xs">
              版 {s.evidence.revision}・{s.section?.pageLabel ?? '該当箇所'} {s.section?.title}・
              {s.evidence.isSynthetic ? '架空の模擬資料' : '資料'}
            </p>
          </div>
          {s.section && (
            <Button
              variant="outline"
              size="sm"
              data-evidence-ref={`${s.evidence.id}#${s.section.id}`}
              onClick={() => open({ evidenceId: s.evidence.id, sectionId: s.section!.id })}
            >
              <FileText />
              {s.section.pageLabel ?? '該当箇所'}を開く
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** トピック一覧の1行に出す件数。0件・未登録は明示する */
export function topicCounts(topicId: string, guidelineCount: number) {
  const refs = getTopicIssueRefs(topicId);
  return {
    guidelineCount,
    projectCount: new Set(refs.map((r) => r.project.id)).size,
    issueCount: refs.length,
  };
}

export function SectionTitle({ children, note }: { children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="mb-3">
      <h2 className="flex items-center gap-1.5 text-base font-semibold">
        <ChevronRight className="text-muted-foreground size-4" />
        {children}
      </h2>
      {note && <p className="text-muted-foreground mt-0.5 pl-5.5 text-xs">{note}</p>}
    </div>
  );
}
