import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { FigureView } from '../../components/FigureView';
import { CoverageTag, ProgressTag, RecognitionTag, ResidualTag } from '../../components/ui';
import { getFigure, type RiskMapView } from '../../data/repository';
import { certaintyLabel, coverageLabel } from '../../domain/labels';
import type { Risk } from '../../domain/types';
import { matchesFilter, riskFilterDescription, riskFilterLabel, type RiskFilter, type Selection } from './selection';

interface Props {
  map: RiskMapView;
  selection: Selection;
  onSelectStage: (stageId: string | undefined) => void;
  onSelectRisk: (riskId: string | undefined) => void;
  onFilter: (filter: RiskFilter) => void;
}

interface Arc {
  key: string;
  d: string;
  labelX: number;
  labelY: number;
  label: string;
}

/** S02-B 工程リスクマップ（主役）。工程順に並べ、着目リスクと影響先参照を区別して表示する */
export function RiskMap({ map, selection, onSelectStage, onSelectRisk, onFilter }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef(new Map<string, HTMLDivElement>());
  const headRefs = useRef(new Map<string, HTMLButtonElement>());
  const [arcs, setArcs] = useState<Arc[]>([]);

  const selectedRisk = selection.riskId ? map.risks.find((r) => r.id === selection.riskId) : undefined;
  const visible = (r: Risk) => matchesFilter(r, selection.filter);
  const visibleCount = map.risks.filter(visible).length;
  const hiddenCount = map.uniqueRiskCount - visibleCount;

  // 選択中のリスクに限り、影響関係の線を描く（すべての線を常時重ねない）
  const computeArcs = useCallback(() => {
    const track = trackRef.current;
    if (!track || !selectedRisk) return setArcs([]);
    const tr = track.getBoundingClientRect();
    const next: Arc[] = [];
    for (const from of selectedRisk.attentionStageIds) {
      const a = colRefs.current.get(from)?.getBoundingClientRect();
      if (!a) continue;
      for (const link of selectedRisk.impactLinks) {
        const b = colRefs.current.get(link.stageId)?.getBoundingClientRect();
        if (!b) continue;
        const x1 = a.left - tr.left + a.width / 2 + track.scrollLeft;
        const x2 = b.left - tr.left + b.width / 2 + track.scrollLeft - 6;
        const y = a.top - tr.top + 2;
        const lift = 30;
        next.push({
          key: `${from}-${link.stageId}`,
          d: `M ${x1} ${y} C ${x1} ${y - lift}, ${x2} ${y - lift}, ${x2} ${y}`,
          labelX: (x1 + x2) / 2,
          labelY: y - lift + 4,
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
    <section className="riskmap panel" aria-labelledby="riskmap-h">
      <div className="riskmap__header">
        <h2 id="riskmap-h" className="section-title">
          工程構成・リスクマップ
        </h2>
        <div className="riskmap__filters" role="radiogroup" aria-label="リスクの絞り込み">
          {(Object.keys(riskFilterLabel) as RiskFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={selection.filter === f}
              className={`seg ${selection.filter === f ? 'seg--on' : ''}`}
              title={riskFilterDescription[f]}
              onClick={() => onFilter(f)}
            >
              {riskFilterLabel[f]}
            </button>
          ))}
        </div>
        <p className="riskmap__count" aria-live="polite">
          リスク {map.uniqueRiskCount}件（ユニーク）
          {hiddenCount > 0 && (
            <>
              {' '}
              ／ <strong>{hiddenCount}件を絞り込みで非表示</strong>
              <button type="button" className="link-button" onClick={() => onFilter('all')}>
                解除
              </button>
            </>
          )}
          {(selection.stageId || selection.riskId) && (
            <button type="button" className="link-button" onClick={() => onSelectStage(undefined)}>
              選択を解除して全体表示
            </button>
          )}
        </p>
      </div>
      <Legend />
      <div className="riskmap__scroll" ref={trackRef}>
        <svg className="riskmap__arcs" aria-hidden="true">
          <defs>
            <marker id="impact-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className="riskmap__arrowhead" />
            </marker>
          </defs>
          {arcs.map((a) => (
            <g key={a.key}>
              <path d={a.d} className="riskmap__arc" markerEnd="url(#impact-arrow)" />
              <text x={a.labelX} y={a.labelY} className="riskmap__arc-label" textAnchor="middle">
                {a.label}
              </text>
            </g>
          ))}
        </svg>
        <ol className="riskmap__track">
          {map.stages.map(({ stage, attention, impacts }, index) => {
            const isSelected = selection.stageId === stage.id;
            const isAttention = !!selectedRisk?.attentionStageIds.includes(stage.id);
            const impactOfSelected = selectedRisk?.impactLinks.find((l) => l.stageId === stage.id);
            const fig = stage.figureIds.map(getFigure).find(Boolean);
            const shownAttention = attention.filter(visible);
            const shownImpacts = impacts.filter((i) => visible(i.risk));
            const hidden = attention.length - shownAttention.length + impacts.length - shownImpacts.length;
            return (
              <li
                key={stage.id}
                data-stage-id={stage.id}
                className={[
                  'stage',
                  isSelected && 'stage--selected',
                  isAttention && 'stage--attention',
                  impactOfSelected && 'stage--impact',
                  selectedRisk && !isAttention && !impactOfSelected && 'stage--dim',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {index > 0 && (
                  <span className="stage__order-arrow" aria-hidden="true">
                    →
                  </span>
                )}
                <div className="stage__card" ref={(el) => void (el ? colRefs.current.set(stage.id, el) : colRefs.current.delete(stage.id))}>
                  <button
                    type="button"
                    className="stage__head"
                    aria-pressed={isSelected}
                    ref={(el) => void (el ? headRefs.current.set(stage.id, el) : headRefs.current.delete(stage.id))}
                    onClick={() => onSelectStage(stage.id)}
                    onKeyDown={(e) => onKeyDown(e, index)}
                  >
                    <span className="stage__no">工程{stage.order}</span>
                    <span className="stage__name">{stage.name}</span>
                    <span className="stage__purpose">{stage.purpose}</span>
                  </button>
                  {isAttention && <span className="stage__flag stage__flag--attention">着目工程</span>}
                  {impactOfSelected && <span className="stage__flag stage__flag--impact">影響先（{certaintyLabel[impactOfSelected.certainty]}）</span>}
                  {fig && (
                    <div className="stage__figure">
                      <FigureView figure={fig} showCaption={false} highlightPartIds={selectedRisk?.partIds} />
                    </div>
                  )}
                  <div className="stage__risks">
                    {shownAttention.map((r) => (
                      <RiskChip key={r.id} risk={r} selected={selection.riskId === r.id} onClick={() => onSelectRisk(r.id)} />
                    ))}
                    {shownImpacts.map(({ risk, link }) => (
                      <button
                        key={`impact-${risk.id}`}
                        type="button"
                        className={`impact-chip ${selection.riskId === risk.id ? 'impact-chip--selected' : ''}`}
                        aria-pressed={selection.riskId === risk.id}
                        onClick={() => onSelectRisk(risk.id)}
                        title={link.explanation}
                      >
                        <span className="impact-chip__label">↳ 影響先（{certaintyLabel[link.certainty]}）</span>
                        <span className="impact-chip__title">
                          {risk.id} {risk.title}
                        </span>
                      </button>
                    ))}
                    {attention.length === 0 && impacts.length === 0 && <p className="stage__empty">{emptyText(stage.coverage)}</p>}
                    {attention.length === 0 && impacts.length > 0 && hidden === 0 && (
                      <p className="stage__empty">自工程のリスク：{emptyText(stage.coverage)}</p>
                    )}
                    {hidden > 0 && <p className="stage__hidden">絞り込みで {hidden}件 非表示</p>}
                  </div>
                  <div className="stage__coverage">
                    <CoverageTag value={stage.coverage} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="riskmap__cross">
        <h3 className="sub-title">工程横断・案件全体のリスク</h3>
        {map.projectRisks.length === 0 ? (
          <p className="muted small">この案件には、工程に割り当てない案件全体・工程横断のリスクの記録はありません（記録なし＝問題なし、ではありません）。</p>
        ) : (
          <div className="riskmap__cross-list">
            {map.projectRisks.filter(visible).map((r) => (
              <RiskChip key={r.id} risk={r} selected={selection.riskId === r.id} onClick={() => onSelectRisk(r.id)} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function emptyText(coverage: RiskMapView['stages'][number]['stage']['coverage']) {
  if (coverage === 'reviewed_no_concern') return '確認記録あり・懸念の記載なし（記録範囲内）';
  if (coverage === 'not_recorded') return 'リスクの記録なし（未記録。安全を意味しない）';
  return coverageLabel[coverage];
}

function RiskChip({ risk, selected, onClick }: { risk: Risk; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`risk-chip ${selected ? 'risk-chip--selected' : ''}`} aria-pressed={selected} onClick={onClick}>
      <span className="risk-chip__title">
        <span className="risk-chip__id">{risk.id}</span> {risk.title}
      </span>
      <span className="risk-chip__tags">
        <RecognitionTag value={risk.recognition} />
        <ProgressTag value={risk.progress} />
        <ResidualTag value={risk.residual.state} />
      </span>
    </button>
  );
}

function Legend() {
  return (
    <ul className="legend" aria-label="凡例">
      <li>
        <span className="legend__order" aria-hidden="true">→</span> 工程の順序
      </li>
      <li>
        <svg width="34" height="12" aria-hidden="true">
          <path d="M2 10 C 8 0, 26 0, 32 10" className="riskmap__arc" />
        </svg>
        影響関係（選択中のリスクのみ表示）
      </li>
      <li>
        <span className="legend__box legend__box--solid" aria-hidden="true" /> 自工程で着目したリスク
      </li>
      <li>
        <span className="legend__box legend__box--dashed" aria-hidden="true" /> 他工程からの影響先（リスク実体ではない）
      </li>
      <li>◇ 事前懸念　◆ 顕在化　△ 対策後の状態</li>
      <li>● リスク記録あり　○ 確認記録あり・懸念なし　— 固有リスク未記録</li>
    </ul>
  );
}
