import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { FigureView } from '@/components/FigureView';
import { coverageSymbol, coverageText, recognitionSymbol } from '@/components/status';
import { getFigure, type RiskMapView } from '@/data/repository';
import { certaintyLabel, recognitionLabel } from '@/domain/labels';
import type { Risk } from '@/domain/types';
import { cn } from '@/lib/utils';
import { matchesFilter, type Selection } from './selection';

interface Props {
  map: RiskMapView;
  selection: Selection;
  onSelectStage: (stageId: string) => void;
  onSelectRisk: (riskId: string) => void;
}

interface Arc {
  key: string;
  d: string;
  labelX: number;
  labelY: number;
  label: string;
}

/**
 * 工程の流れ（図が主役）。各工程には「そこで着目したリスク」を1行で、
 * 他工程から影響を受けるものは参照として小さく示す。状態の詳細は下の説明パネルに任せる。
 */
export function RiskMap({ map, selection, onSelectStage, onSelectRisk }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const headRefs = useRef(new Map<string, HTMLButtonElement>());
  const [arcs, setArcs] = useState<Arc[]>([]);
  const selectedRisk = selection.riskId ? map.risks.find((r) => r.id === selection.riskId) : undefined;
  const visible = (r: Risk) => matchesFilter(r, selection.filter);

  // 選択中のリスクに限り、着目工程 → 影響先工程の矢印を描く
  const computeArcs = useCallback(() => {
    const track = trackRef.current;
    if (!track || !selectedRisk) return setArcs([]);
    const tr = track.getBoundingClientRect();
    const next: Arc[] = [];
    for (const from of selectedRisk.attentionStageIds) {
      const a = cardRefs.current.get(from)?.getBoundingClientRect();
      if (!a) continue;
      for (const link of selectedRisk.impactLinks) {
        const b = cardRefs.current.get(link.stageId)?.getBoundingClientRect();
        if (!b) continue;
        const x1 = a.left - tr.left + a.width / 2 + track.scrollLeft;
        const x2 = b.left - tr.left + b.width / 2 + track.scrollLeft;
        const y = a.top - tr.top - 2;
        const lift = 26 + Math.min(14, Math.abs(x2 - x1) / 40);
        next.push({
          key: `${from}-${link.stageId}`,
          d: `M ${x1} ${y} C ${x1} ${y - lift}, ${x2} ${y - lift}, ${x2} ${y - 4}`,
          labelX: (x1 + x2) / 2,
          labelY: y - lift + 2,
          label: `影響（${certaintyLabel[link.certainty]}）`,
        });
      }
    }
    setArcs(next);
  }, [selectedRisk]);

  useLayoutEffect(() => {
    computeArcs();
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => computeArcs());
    ro.observe(track);
    return () => ro.disconnect();
  }, [computeArcs, selection.filter]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = map.stages[index + (e.key === 'ArrowRight' ? 1 : -1)];
    if (!next) return;
    headRefs.current.get(next.stage.id)?.focus();
    onSelectStage(next.stage.id);
  };

  return (
    <div ref={trackRef} className="relative overflow-x-auto pt-12 pb-1" data-testid="riskmap-track">
      <svg className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible" aria-hidden="true" data-testid="riskmap-arcs">
        <defs>
          <marker id="impact-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="fill-primary" />
          </marker>
        </defs>
        {arcs.map((a) => (
          <g key={a.key} data-arc>
            <path d={a.d} className="stroke-primary fill-none" strokeWidth={1.75} strokeDasharray="5 4" markerEnd="url(#impact-arrow)" />
          </g>
        ))}
      </svg>
      <ol className="grid min-w-min auto-cols-[minmax(210px,1fr)] grid-flow-col gap-3">
        {map.stages.map(({ stage, attention, impacts }, index) => {
          const isSelected = selection.stageId === stage.id;
          const isAttention = !!selectedRisk?.attentionStageIds.includes(stage.id);
          const impactOfSelected = selectedRisk?.impactLinks.find((l) => l.stageId === stage.id);
          const isDim = !!selectedRisk && !isAttention && !impactOfSelected;
          const fig = stage.figureIds.map(getFigure).find(Boolean);
          const shownAttention = attention.filter(visible);
          const shownImpacts = impacts.filter((i) => visible(i.risk));
          const hidden = attention.length - shownAttention.length + impacts.length - shownImpacts.length;
          return (
            <li
              key={stage.id}
              data-stage-id={stage.id}
              data-selected={isSelected || undefined}
              data-attention={isAttention || undefined}
              data-impact={impactOfSelected ? true : undefined}
              data-dim={isDim || undefined}
              className="relative flex"
            >
              {index > 0 && (
                <span className="text-muted-foreground/60 absolute top-9 -left-3 z-10 -translate-x-1/2 text-sm" aria-hidden="true">
                  ▶
                </span>
              )}
              <div
                ref={(el) => void (el ? cardRefs.current.set(stage.id, el) : cardRefs.current.delete(stage.id))}
                className={cn(
                  'bg-card relative flex flex-1 flex-col rounded-xl border transition-all',
                  isSelected && !selectedRisk && 'border-primary ring-primary ring-2',
                  isAttention && 'border-primary ring-primary ring-2',
                  impactOfSelected && 'border-primary border-2 border-dashed',
                  isDim && 'opacity-45',
                )}
              >
                {isAttention && (
                  <span className="bg-primary text-primary-foreground absolute -top-2.5 right-3 rounded-full px-2 text-[11px] leading-5 font-semibold">
                    着目した工程
                  </span>
                )}
                {impactOfSelected && (
                  <span className="border-primary text-primary absolute -top-2.5 right-3 rounded-full border border-dashed bg-white px-2 text-[11px] leading-[18px] font-semibold">
                    影響先（{certaintyLabel[impactOfSelected.certainty]}）
                  </span>
                )}
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`工程${stage.order} ${stage.name}：${stage.purpose}`}
                  ref={(el) => void (el ? headRefs.current.set(stage.id, el) : headRefs.current.delete(stage.id))}
                  onClick={() => onSelectStage(stage.id)}
                  onKeyDown={(e) => onKeyDown(e, index)}
                  className={cn(
                    'hover:bg-muted/60 focus-visible:ring-ring/50 rounded-t-xl px-3.5 pt-3 pb-2 text-left outline-none focus-visible:ring-[3px]',
                    isSelected && 'bg-accent/60',
                  )}
                >
                  <span className="text-muted-foreground block text-xs font-medium">工程{stage.order}</span>
                  <span className="block font-bold">{stage.name}</span>
                  <span className="text-muted-foreground block text-xs">{stage.purpose}</span>
                </button>
                {fig && (
                  <div className="px-2">
                    <FigureView figure={fig} caption={false} highlightPartIds={selectedRisk?.partIds} onlyHighlighted dotMarkers />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-1.5 px-2.5 pt-1 pb-2.5">
                  {shownAttention.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      data-risk-chip={r.id}
                      aria-pressed={selection.riskId === r.id}
                      onClick={() => onSelectRisk(r.id)}
                      className={cn(
                        'hover:border-primary focus-visible:ring-ring/50 flex gap-1.5 rounded-lg border px-2.5 py-2 text-left text-sm outline-none focus-visible:ring-[3px]',
                        selection.riskId === r.id ? 'border-primary bg-accent' : 'bg-card',
                      )}
                    >
                      <span
                        className={cn('mt-px shrink-0', r.recognition === 'observed' ? 'text-caution' : 'text-muted-foreground')}
                        title={recognitionLabel[r.recognition]}
                      >
                        {recognitionSymbol[r.recognition]}
                        <span className="sr-only">{recognitionLabel[r.recognition]}</span>
                      </span>
                      <span className="leading-snug">
                        <span className="text-muted-foreground mr-1 font-mono text-xs">{r.id}</span>
                        <span className="font-medium">{r.title}</span>
                      </span>
                    </button>
                  ))}
                  {shownImpacts.map(({ risk, link }) => (
                    <button
                      key={`impact-${risk.id}`}
                      type="button"
                      data-impact-chip={risk.id}
                      aria-pressed={selection.riskId === risk.id}
                      onClick={() => onSelectRisk(risk.id)}
                      title={link.explanation}
                      className={cn(
                        'text-muted-foreground hover:text-primary hover:border-primary rounded-lg border border-dashed px-2.5 py-1.5 text-left text-xs',
                        selection.riskId === risk.id && 'border-primary text-primary',
                      )}
                    >
                      ↳ {risk.id} の影響を受ける（{certaintyLabel[link.certainty]}）
                    </button>
                  ))}
                  {attention.length === 0 && hidden === 0 && (
                    <p className="text-muted-foreground text-xs" data-coverage={stage.coverage}>
                      <span aria-hidden="true">{coverageSymbol[stage.coverage]} </span>
                      {coverageText[stage.coverage]}
                    </p>
                  )}
                  {hidden > 0 && <p className="text-muted-foreground/80 text-xs">絞り込みで {hidden}件 非表示</p>}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
