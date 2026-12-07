import { Link } from 'react-router-dom';
import { FigureView } from '../../components/FigureView';
import { ConditionValue, CoverageTag, EvidenceRefs, Missing, ProgressTag, RecognitionTag, ResidualTag, Tag } from '../../components/ui';
import { getStageDetail } from '../../data/repository';
import { certaintyLabel, conditionStateLabel, operationTypeLabel } from '../../domain/labels';
import type { Risk } from '../../domain/types';
import { matchesFilter, type Selection } from './selection';

interface Props {
  stageId: string;
  selection: Selection;
  onSelectStage: (stageId: string | undefined) => void;
  onSelectRisk: (riskId: string) => void;
  onSelectPart: (partId: string) => void;
}

/** S03 工程詳細（S02内パネル）。自工程で着目／他工程からの影響／全体に関係 を区別する */
export function StageDetailPanel({ stageId, selection, onSelectStage, onSelectRisk, onSelectPart }: Props) {
  const d = getStageDetail(stageId);
  if (!d) return null;
  const { stage, project } = d;
  const partFilter = (r: Risk) => !selection.partId || r.partIds.includes(selection.partId);
  const attention = d.attention.filter(partFilter);
  const impacts = d.impacts.filter((i) => partFilter(i.risk));
  const total = d.project.stageIds.length;
  const selectedPart = d.parts.find((p) => p.id === selection.partId);

  return (
    <section className="stage-detail panel" aria-labelledby="stage-detail-h">
      <header className="stage-detail__header">
        <div>
          <p className="eyebrow">
            選択中の工程（{stage.order}/{total}）・{stage.id}
          </p>
          <h2 id="stage-detail-h" className="section-title">
            工程{stage.order}：{stage.name}
          </h2>
        </div>
        <div className="stage-detail__nav">
          <button type="button" className="button" disabled={!d.prev} onClick={() => d.prev && onSelectStage(d.prev.id)}>
            ← 前工程{d.prev ? `：${d.prev.name}` : ''}
          </button>
          <button type="button" className="button" disabled={!d.next} onClick={() => d.next && onSelectStage(d.next.id)}>
            次工程{d.next ? `：${d.next.name}` : ''} →
          </button>
          <button type="button" className="button button--ghost" onClick={() => onSelectStage(undefined)} aria-label="工程の選択を解除">
            閉じる
          </button>
        </div>
      </header>

      <div className="stage-detail__grid">
        <div className="stage-detail__figure">
          {d.figures.map((f) => (
            <FigureView
              key={f.id}
              figure={f}
              selectedPartId={selection.partId}
              highlightPartIds={selection.riskId ? d.attention.concat(d.impacts.map((i) => i.risk)).find((r) => r.id === selection.riskId)?.partIds : []}
              onSelectPart={onSelectPart}
            />
          ))}
          <div className="part-links">
            <span className="muted small">対象部位：</span>
            {d.parts.length === 0 && <Missing>部位の記録なし</Missing>}
            {d.parts.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`chip-link ${selection.partId === p.id ? 'chip-link--on' : ''}`}
                aria-pressed={selection.partId === p.id}
                onClick={() => onSelectPart(p.id)}
                title={p.description}
              >
                {p.label}（{p.id}）
              </button>
            ))}
          </div>
        </div>

        <div className="stage-detail__info">
          <dl className="kv">
            <dt>目的</dt>
            <dd>{stage.purpose}</dd>
            <dt>入力 → 出力</dt>
            <dd>
              {stage.inputSummary} → {stage.outputSummary}
            </dd>
            <dt>工程種別</dt>
            <dd>{stage.operationTypes.map((o) => operationTypeLabel[o]).join('・')}</dd>
            <dt>記録範囲</dt>
            <dd>
              <CoverageTag value={stage.coverage} />
              <span className="small"> {stage.coverageNote}</span>
              {stage.coverageSourceRefs.length > 0 && (
                <>
                  {' '}
                  <EvidenceRefs refs={stage.coverageSourceRefs} />
                </>
              )}
            </dd>
          </dl>

          <h3 className="sub-title">工程固有条件</h3>
          {stage.conditions.length === 0 ? (
            <p className="small">
              <Missing>工程固有条件の記録なし</Missing>
            </p>
          ) : (
            <table className="table table--compact">
              <tbody>
                {stage.conditions.map((c) => (
                  <tr key={c.id}>
                    <th scope="row">{c.label}</th>
                    <td>
                      <ConditionValue condition={c} />
                      {c.note && <div className="muted small">{c.note}</div>}
                    </td>
                    <td className="nowrap">{conditionStateLabel[c.state]}</td>
                    <td>
                      <EvidenceRefs refs={c.sourceRefs} empty="出典なし" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h3 className="sub-title">適用される案件共通条件（参照）</h3>
          {d.appliedProjectConditions.length === 0 ? (
            <p className="small muted">この工程のリスクが参照する共通条件はありません。案件全体の前提は上部「設計前提・設計意図」を参照してください。</p>
          ) : (
            <p className="ref-conditions">
              {d.appliedProjectConditions.map((c) => (
                <span key={c.id} className="ref-condition">
                  {c.label}：<ConditionValue condition={c} />
                </span>
              ))}
            </p>
          )}
        </div>
      </div>

      <div className="stage-detail__risks">
        <h3 className="sub-title">
          この工程に関係するリスク
          {selectedPart && (
            <span className="filter-note">
              部位「{selectedPart.label}」で絞り込み中
              <button type="button" className="link-button" onClick={() => onSelectPart(selectedPart.id)}>
                解除
              </button>
            </span>
          )}
        </h3>
        <div className="risk-groups">
          <RiskGroup title="自工程で着目" empty={attentionEmpty(stage.coverage)}>
            {attention.map((r) => (
              <RiskLine key={r.id} risk={r} selection={selection} onSelectRisk={onSelectRisk} />
            ))}
          </RiskGroup>
          <RiskGroup title="他工程からの影響" empty="他工程からの影響の記録なし">
            {impacts.map(({ risk, link }) => (
              <RiskLine
                key={risk.id}
                risk={risk}
                selection={selection}
                onSelectRisk={onSelectRisk}
                note={
                  <>
                    <Tag tone="outline">{certaintyLabel[link.certainty]}</Tag> {link.explanation}（着目工程：{risk.attentionStageIds.join(', ')}）{' '}
                    <EvidenceRefs refs={link.sourceRefs} />
                  </>
                }
              />
            ))}
          </RiskGroup>
          <RiskGroup title="全体に関係" empty="工程横断・案件全体のリスクの記録なし">
            {d.projectRisks.filter(partFilter).map((r) => (
              <RiskLine key={r.id} risk={r} selection={selection} onSelectRisk={onSelectRisk} />
            ))}
          </RiskGroup>
        </div>
        <p className="muted small">
          一般的な設計上の確認観点（設計指針）は、案件の記録とは区別して表示します（D2.5で実装予定）。{project.title}の記録にないことは「検討されなかった」ことを意味しません。
        </p>
      </div>
    </section>
  );
}

function attentionEmpty(coverage: string) {
  if (coverage === 'reviewed_no_concern') return '確認記録あり・懸念の記載なし（当時の記録範囲に限る。全観点の確認済みではない）';
  if (coverage === 'not_recorded') return '固有リスクの記録なし（未記録。安全・確認済みを意味しない）';
  return '記録なし';
}

function RiskGroup({ title, empty, children }: { title: string; empty: string; children: React.ReactNode[] }) {
  const items = children.filter(Boolean);
  return (
    <div className="risk-group">
      <h4 className="risk-group__title">{title}</h4>
      {items.length === 0 ? <p className="small muted">{empty}</p> : <ul className="risk-group__list">{items}</ul>}
    </div>
  );
}

function RiskLine({ risk, selection, onSelectRisk, note }: { risk: Risk; selection: Selection; onSelectRisk: (id: string) => void; note?: React.ReactNode }) {
  const filteredOut = !matchesFilter(risk, selection.filter);
  return (
    <li className={`risk-line ${selection.riskId === risk.id ? 'risk-line--selected' : ''}`}>
      <button type="button" className="risk-line__title" aria-pressed={selection.riskId === risk.id} onClick={() => onSelectRisk(risk.id)}>
        {risk.id} {risk.title}
      </button>
      {filteredOut && <span className="muted small">（マップでは絞り込みにより非表示）</span>}
      <div className="risk-line__tags">
        <RecognitionTag value={risk.recognition} />
        <ProgressTag value={risk.progress} />
        <ResidualTag value={risk.residual.state} />
      </div>
      {note && <div className="risk-line__note small">{note}</div>}
      <div className="risk-line__issues">
        {risk.issueIds.map((iid) => (
          <Link key={iid} to={`/issues/${iid}`} className="button button--small">
            検討課題 {iid} を開く →
          </Link>
        ))}
      </div>
    </li>
  );
}
