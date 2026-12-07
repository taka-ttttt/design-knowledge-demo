import { useState } from 'react';
import { assetUrl } from '@/app/assetUrl';
import { getPart } from '@/data/repository';
import type { Figure } from '@/domain/types';
import { cn } from '@/lib/utils';

interface Props {
  figure: Figure;
  /** 強調する部位（選択中のリスクの対象部位など） */
  highlightPartIds?: string[];
  selectedPartId?: string;
  /** 指定すると部位マーカーがクリック可能になる */
  onSelectPart?: (partId: string) => void;
  /** 部位マーカーを出さない（小さく並べる場合） */
  hideMarkers?: boolean;
  /** 強調対象の部位マーカーだけを出す */
  onlyHighlighted?: boolean;
  /** 小さく表示する図では、部位を文字なしの点で示す */
  dotMarkers?: boolean;
  caption?: string | false;
  className?: string;
  frameClassName?: string;
}

/** 模式図＋部位マーカー。図だけに依存しないよう、呼び出し側でテキストでも部位を示す */
export function FigureView({
  figure,
  highlightPartIds = [],
  selectedPartId,
  onSelectPart,
  hideMarkers,
  onlyHighlighted,
  dotMarkers,
  caption,
  className,
  frameClassName,
}: Props) {
  const [failed, setFailed] = useState(false);
  const captionText = caption === false ? null : (caption ?? `${figure.kindLabel}・模式図（実寸ではない）`);
  return (
    <figure className={cn('m-0', className)}>
      <div
        className={cn('relative w-full overflow-hidden rounded-lg bg-white', frameClassName)}
        style={{ aspectRatio: `${figure.viewBox.width} / ${figure.viewBox.height}` }}
      >
        {failed ? (
          <div role="img" aria-label={figure.alt} className="text-muted-foreground grid h-full place-items-center p-3 text-center text-xs">
            図を読み込めませんでした（{figure.id}）
          </div>
        ) : (
          <img src={assetUrl(figure.src)} alt={figure.alt} onError={() => setFailed(true)} className="block size-full" />
        )}
        {!hideMarkers &&
          figure.markers
            .filter((m) => !onlyHighlighted || (!!m.partId && highlightPartIds.includes(m.partId)))
            .map((m) => {
            const part = m.partId ? getPart(m.partId) : undefined;
            const active = !!m.partId && (selectedPartId === m.partId || highlightPartIds.includes(m.partId));
            const style = { left: `${(m.x / figure.viewBox.width) * 100}%`, top: `${(m.y / figure.viewBox.height) * 100}%` };
            const cls = cn(
              'absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2 py-px text-[11px] leading-4 font-medium whitespace-nowrap shadow-xs transition-colors',
              active ? 'border-primary bg-primary text-primary-foreground' : 'border-primary/40 bg-white/95 text-primary',
            );
            const text = part?.label ?? m.label;
            if (dotMarkers) {
              return (
                <span
                  key={m.id}
                  title={text}
                  aria-hidden="true"
                  className="border-primary bg-primary/25 absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                  style={style}
                />
              );
            }
            if (onSelectPart && m.partId) {
              return (
                <button
                  key={m.id}
                  type="button"
                  data-part-id={m.partId}
                  className={cn(cls, 'hover:border-primary cursor-pointer focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]')}
                  style={style}
                  aria-pressed={selectedPartId === m.partId}
                  aria-label={`部位：${text}（${m.partId}）で絞り込む`}
                  onClick={() => onSelectPart(m.partId!)}
                >
                  {text}
                </button>
              );
            }
            return (
              <span key={m.id} className={cls} style={style} aria-hidden="true">
                {text}
              </span>
            );
          })}
      </div>
      {captionText && <figcaption className="text-muted-foreground mt-1.5 text-xs">{captionText}</figcaption>}
    </figure>
  );
}
