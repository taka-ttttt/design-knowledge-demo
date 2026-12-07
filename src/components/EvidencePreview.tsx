/*
 * S05 根拠資料プレビュー。根拠リンクから開く右ドロワー（shadcn/ui Sheet）。
 * 閉じても元画面のスクロール・選択状態は変わらない（URLを変えない）。Esc・閉じるボタン・フォーカス復帰は Radix Dialog による。
 */
import { ExternalLink } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { assetUrl } from '@/app/assetUrl';
import { FigureView } from '@/components/FigureView';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { getEvidence } from '@/data/repository';
import { evidenceDocTypeLabel } from '@/domain/labels';
import type { EvidenceRef } from '@/domain/types';

interface Ctx {
  open: (ref: EvidenceRef) => void;
}
const EvidenceContext = createContext<Ctx | null>(null);

export function useEvidencePreview(): Ctx {
  const ctx = useContext(EvidenceContext);
  if (!ctx) throw new Error('EvidencePreviewProvider がありません');
  return ctx;
}

export function EvidencePreviewProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<EvidenceRef | null>(null);
  // 開いた根拠リンクを覚え、閉じたときにフォーカスを戻す
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const open = useCallback((ref: EvidenceRef) => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setCurrent(ref);
  }, []);
  const value = useMemo(() => ({ open }), [open]);
  const view = current ? getEvidence(current) : undefined;
  const src = view && current ? `${assetUrl(view.evidence.contentPath)}#${current.sectionId}` : '';
  const isKnowledge = view?.evidence.scope === 'knowledge';

  return (
    <EvidenceContext.Provider value={value}>
      {children}
      <Sheet open={!!current} onOpenChange={(o) => !o && setCurrent(null)}>
        <SheetContent side="right" className="w-full gap-0 sm:max-w-[min(920px,92vw)]"
          data-testid="evidence-preview"
          onCloseAutoFocus={(e) => {
            const el = returnFocusRef.current;
            if (el && el.isConnected) {
              e.preventDefault();
              el.focus({ preventScroll: true });
            }
          }}
          onOpenAutoFocus={(e) => {
            // 既定では最初のフォーカス可能要素（資料のiframe）に入り Esc が効かなくなるため、パネル自体にフォーカスする
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.focus();
          }}
        >
          {view && current && (
            <>
              <SheetHeader className="gap-2 border-b px-6 pt-5 pb-4">
                <div className="flex flex-wrap items-center gap-1.5 pr-8">
                  <Badge variant={isKnowledge ? 'secondary' : 'outline'}>{isKnowledge ? '教材原資料' : '案件エビデンス'}</Badge>
                  <Badge variant="outline" className="font-normal">
                    {evidenceDocTypeLabel[view.evidence.type]}
                  </Badge>
                  <Badge variant="caution">架空資料</Badge>
                </div>
                <SheetTitle className="text-lg leading-snug">
                  <span className="text-muted-foreground mr-2 font-mono text-sm">{view.evidence.id}</span>
                  {view.evidence.title}
                </SheetTitle>
                <SheetDescription asChild>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-sm">
                    <dt>該当箇所</dt>
                    <dd className="text-foreground">
                      {view.section?.pageLabel && <span className="mr-1 font-medium">{view.section.pageLabel}</span>}
                      {view.section?.title ?? current.sectionId}
                      <span className="text-muted-foreground ml-1 font-mono text-xs">#{current.sectionId}</span>
                    </dd>
                    <dt>版・時点</dt>
                    <dd className="text-foreground">
                      {view.evidence.revision}・{view.evidence.date ?? '作成時点は未記録'}
                    </dd>
                    {view.project && (
                      <>
                        <dt>案件</dt>
                        <dd className="text-foreground">
                          {view.project.id} {view.project.title}
                        </dd>
                      </>
                    )}
                    <dt>位置づけ</dt>
                    <dd className="text-foreground">{view.evidence.verificationNote}</dd>
                  </dl>
                </SheetDescription>
              </SheetHeader>
              <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
                {view.section && (
                  <div className="bg-muted/50 rounded-lg border px-4 py-3 text-sm">
                    <p className="text-muted-foreground mb-0.5 text-xs font-medium">該当箇所の要約（本アプリが付けた要約。原文は下の資料本文）</p>
                    <p>{view.section.summary}</p>
                  </div>
                )}
                {view.figure && (
                  <FigureView figure={view.figure} highlightPartIds={current.partId ? [current.partId] : []} frameClassName="border" />
                )}
                <div className="flex min-h-[520px] flex-1 flex-col">
                  <p className="text-muted-foreground mb-1 text-xs">資料本文（架空資料の原文。該当箇所を強調表示）</p>
                  <iframe
                    key={src}
                    src={src}
                    title={`${view.evidence.id} ${view.evidence.title}`}
                    className="min-h-[520px] w-full flex-1 rounded-lg border bg-white"
                    onLoad={(e) => {
                      // 資料本文（同一オリジン）にフォーカスがあっても Esc で閉じられるようにする
                      const doc = e.currentTarget.contentDocument;
                      doc?.addEventListener('keydown', (ev) => {
                        if (ev.key === 'Escape') setCurrent(null);
                      });
                    }}
                  />
                </div>
                <div>
                  <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
                    <a href={src} target="_blank" rel="noreferrer">
                      <ExternalLink />
                      資料を別タブで開く
                    </a>
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </EvidenceContext.Provider>
  );
}
