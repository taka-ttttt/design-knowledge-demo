import { assetUrl } from '../app/assetUrl';
import { useState } from 'react';
import type { Figure } from '../domain/types';
import { getPart } from '../data/repository';

interface Props {
  figure: Figure;
  /** 強調する部位（選択中のリスクの対象部位など） */
  highlightPartIds?: string[];
  selectedPartId?: string;
  /** 指定すると部位マーカーがクリック可能になる */
  onSelectPart?: (partId: string) => void;
  showCaption?: boolean;
  className?: string;
}

/** 模式図＋部位マーカー。図だけに依存しないよう、呼び出し側でテキストリンクも用意する */
export function FigureView({ figure, highlightPartIds = [], selectedPartId, onSelectPart, showCaption = true, className }: Props) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className={`figure ${className ?? ''}`}>
      <div className="figure__canvas" style={{ aspectRatio: `${figure.viewBox.width} / ${figure.viewBox.height}` }}>
        {failed ? (
          <div className="figure__error" role="img" aria-label={figure.alt}>
            図を読み込めませんでした（{figure.id}）。<br />
            {figure.alt}
          </div>
        ) : (
          <img src={assetUrl(figure.src)} alt={figure.alt} onError={() => setFailed(true)} loading="lazy" />
        )}
        {figure.markers.map((m) => {
          const part = m.partId ? getPart(m.partId) : undefined;
          const active = !!m.partId && (selectedPartId === m.partId || highlightPartIds.includes(m.partId));
          const style = { left: `${(m.x / figure.viewBox.width) * 100}%`, top: `${(m.y / figure.viewBox.height) * 100}%` };
          const text = part?.label ?? m.label;
          if (onSelectPart && m.partId) {
            return (
              <button
                key={m.id}
                type="button"
                className={`marker ${active ? 'marker--active' : ''}`}
                style={style}
                aria-pressed={selectedPartId === m.partId}
                aria-label={`部位：${m.label}（${m.partId}）を選択`}
                onClick={() => onSelectPart(m.partId!)}
              >
                {text}
              </button>
            );
          }
          return (
            <span key={m.id} className={`marker marker--static ${active ? 'marker--active' : ''}`} style={style} aria-hidden="true">
              {text}
            </span>
          );
        })}
      </div>
      {showCaption && (
        <figcaption className="figure__caption">
          {figure.kindLabel}（模式図・実寸ではない）
        </figcaption>
      )}
    </figure>
  );
}
