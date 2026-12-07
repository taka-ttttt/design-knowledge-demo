import { Link } from 'react-router-dom';
import { EvidenceRefs, EvidenceStageTag, ProgressTag, RecognitionTag, ResidualTag, Tag } from '../../components/ui';
import { getIssue, getPart, getRiskEvidenceStages, getStage } from '../../data/repository';
import { certaintyLabel, impactRelationLabel, residualLabel } from '../../domain/labels';
import type { Risk } from '../../domain/types';

/** 選択中のリスクの要約。判断の詳細は検討課題（S04）で確認する */
export function RiskDetailPanel({ risk, onClose }: { risk?: Risk; onClose: () => void }) {
  if (!risk) {
    return (
      <section className="risk-detail panel panel--placeholder" aria-label="選択中のリスク">
        <h2 className="section-title">選択中のリスク</h2>
        <p className="muted">マップまたは一覧でリスクを選ぶと、着目部位・影響先・検証状態と検討課題への入口を表示します。</p>
      </section>
    );
  }
  const stagesReached = getRiskEvidenceStages(risk.id);
  return (
    <section className="risk-detail panel" aria-labelledby="risk-detail-h">
      <header className="risk-detail__header">
        <div>
          <p className="eyebrow">選択中のリスク・{risk.id}</p>
          <h2 id="risk-detail-h" className="section-title">
            {risk.title}
          </h2>
        </div>
        <button type="button" className="button button--ghost" onClick={onClose} aria-label="リスクの選択を解除">
          閉じる
        </button>
      </header>
      <div className="risk-detail__tags">
        <RecognitionTag value={risk.recognition} />
        <ProgressTag value={risk.progress} />
        <ResidualTag value={risk.residual.state} />
        {stagesReached.length === 0 ? <Tag tone="muted">評価記録なし</Tag> : stagesReached.map((s) => <EvidenceStageTag key={s} value={s} />)}
      </div>
      <dl className="kv">
        <dt>現象</dt>
        <dd>{risk.phenomenon}</dd>
        <dt>認識の理由</dt>
        <dd>
          {risk.rationale} <EvidenceRefs refs={risk.sourceRefs} />
        </dd>
        <dt>対象部位</dt>
        <dd>{risk.partIds.map((p) => `${getPart(p)?.label}（${p}）`).join('、')}</dd>
        <dt>着目工程</dt>
        <dd>{risk.attentionStageIds.map((s) => `工程${getStage(s)?.order} ${getStage(s)?.name}`).join('、')}</dd>
        <dt>影響先</dt>
        <dd>
          {risk.impactLinks.length === 0 ? (
            <span className="muted">影響先の記録なし</span>
          ) : (
            <ul className="plain-list">
              {risk.impactLinks.map((l) => (
                <li key={l.stageId}>
                  工程{getStage(l.stageId)?.order} {getStage(l.stageId)?.name}：{impactRelationLabel[l.relation]}・
                  <strong>{certaintyLabel[l.certainty]}</strong>
                  <div className="small muted">
                    {l.explanation} <EvidenceRefs refs={l.sourceRefs} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </dd>
        <dt>残留・未確認</dt>
        <dd>
          {residualLabel[risk.residual.state]}：{risk.residual.description} <EvidenceRefs refs={risk.residual.sourceRefs} />
        </dd>
      </dl>
      <div className="risk-detail__issues">
        {risk.issueIds.map((iid) => (
          <Link key={iid} to={`/issues/${iid}`} className="button button--primary">
            検討課題 {iid}：{getIssue(iid)?.title} →
          </Link>
        ))}
      </div>
    </section>
  );
}
