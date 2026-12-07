import { Link } from 'react-router-dom';
import { EvidenceStageTag, ProgressTag, RecognitionTag, ResidualTag, Tag } from '../../components/ui';
import { getPart, getRiskEvidenceStages, getStage, type RiskMapView } from '../../data/repository';
import { certaintyLabel } from '../../domain/labels';
import { isRiskRelatedToStage, matchesFilter, riskFilterLabel, type Selection } from './selection';

interface Props {
  map: RiskMapView;
  selection: Selection;
  onSelectRisk: (riskId: string) => void;
  onClearStage: () => void;
}

/** S02-C リスク一覧。図の強調と同期し、工程で絞り込んだことを見出しで示す */
export function RiskTable({ map, selection, onSelectRisk, onClearStage }: Props) {
  const stage = selection.stageId ? getStage(selection.stageId) : undefined;
  const byStage = map.risks.filter((r) => !stage || isRiskRelatedToStage(r, stage.id));
  const rows = byStage.filter((r) => matchesFilter(r, selection.filter));
  return (
    <section className="risk-table panel" aria-labelledby="risk-table-h">
      <div className="risk-table__header">
        <h2 id="risk-table-h" className="section-title">
          {stage ? `工程${stage.order}「${stage.name}」に関係するリスク` : 'リスク一覧（全工程）'}
          <span className="count">
            {rows.length}件 ／ 案件全体 {map.uniqueRiskCount}件
          </span>
        </h2>
        <p className="muted small">
          {stage && (
            <>
              工程で絞り込み中。
              <button type="button" className="link-button" onClick={onClearStage}>
                全工程の表示に戻す
              </button>
            </>
          )}
          {selection.filter !== 'all' && <> 「{riskFilterLabel[selection.filter]}」で絞り込み中。</>}
          件数はリスクIDのユニーク数です（影響先の参照は数えません）。
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="empty-state">条件に一致するリスクはありません（記録なし＝問題なし、ではありません）。</p>
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">リスク・対象部位</th>
                <th scope="col">認識の理由</th>
                <th scope="col">着目／影響工程</th>
                <th scope="col">検討・検証の状態</th>
                <th scope="col">残留・未確認</th>
                <th scope="col">詳細</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const selected = selection.riskId === r.id;
                const stages = getRiskEvidenceStages(r.id);
                return (
                  <tr key={r.id} className={selected ? 'is-selected' : undefined}>
                    <td>
                      <button type="button" className="row-select" aria-pressed={selected} onClick={() => onSelectRisk(r.id)}>
                        <span className="risk-chip__id">{r.id}</span> {r.title}
                      </button>
                      <div className="small muted">{r.partIds.map((p) => getPart(p)?.label).join('、')}</div>
                    </td>
                    <td className="small">
                      <RecognitionTag value={r.recognition} /> {r.rationale}
                    </td>
                    <td className="small">
                      着目：{r.attentionStageIds.map((s) => `${getStage(s)?.order} ${getStage(s)?.name}`).join('、')}
                      <br />
                      影響：
                      {r.impactLinks.length === 0
                        ? '記録なし'
                        : r.impactLinks.map((l) => `${getStage(l.stageId)?.order} ${getStage(l.stageId)?.name}（${certaintyLabel[l.certainty]}）`).join('、')}
                    </td>
                    <td>
                      <ProgressTag value={r.progress} />
                      <div className="tag-row">
                        {stages.length === 0 ? <Tag tone="muted">評価記録なし</Tag> : stages.map((s) => <EvidenceStageTag key={s} value={s} />)}
                      </div>
                    </td>
                    <td className="small">
                      <ResidualTag value={r.residual.state} />
                      <div>{r.residual.description}</div>
                    </td>
                    <td>
                      {r.issueIds.map((iid) => (
                        <Link key={iid} to={`/issues/${iid}`} className="button button--small">
                          {iid} →
                        </Link>
                      ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
