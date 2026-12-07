import { useEffect, useState } from 'react';
import { FigureView } from '../../components/FigureView';
import { ConditionValue, EvidenceRefs, Tag } from '../../components/ui';
import { getFigure, getRisk, getStage } from '../../data/repository';
import { conditionCategoryLabel, conditionStateLabel } from '../../domain/labels';
import type { ConditionCategory, Project } from '../../domain/types';

interface Props {
  project: Project;
  onSelectStage: (stageId: string) => void;
  onSelectRisk: (riskId: string) => void;
}

const categoryOrder: ConditionCategory[] = ['product', 'material', 'production', 'tooling'];

/** S02-A 設計前提・設計意図。主要前提は常時表示し、詳細条件は展開して確認する */
export function PremiseSection({ project, onSelectStage, onSelectRisk }: Props) {
  const storageKey = `premise-open:${project.id}`;
  const [open, setOpen] = useState(() => readSession(storageKey) === '1');
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, open ? '1' : '0');
    } catch {
      /* 保存できない環境では開閉状態を保持しない */
    }
  }, [open, storageKey]);

  const c = (key: string) => project.conditions.find((x) => x.key === key);
  const fig = project.figureIds.map(getFigure).find(Boolean);
  const key = (label: string, k: string) => {
    const cd = c(k);
    return (
      <>
        <dt>{label}</dt>
        <dd>{cd ? <ConditionValue condition={cd} /> : '—'}</dd>
      </>
    );
  };

  return (
    <section className="premise panel" aria-labelledby="premise-h">
      <h2 id="premise-h" className="section-title">
        設計前提・設計意図
      </h2>
      <div className="premise__grid">
        <div className="premise__figure">{fig && <FigureView figure={fig} />}</div>
        <div className="premise__keys">
          <dl className="kv kv--wide">
            <dt>製品・機能</dt>
            <dd>{c('product_shape') ? <ConditionValue condition={c('product_shape')!} /> : '—'}</dd>
            <dt>重点品質</dt>
            <dd>
              <strong>{project.focusQualities.join('、')}</strong>
            </dd>
            <dt>材料・板厚</dt>
            <dd>
              {c('material') && <ConditionValue condition={c('material')!} />}／{c('thickness') && <ConditionValue condition={c('thickness')!} />}
              {c('material_detail')?.value === null && <span className="muted">（詳細材質：未記録）</span>}
            </dd>
            {key('工程数', 'stage_count')}
            <dt>主な制約</dt>
            <dd>
              {c('carrier') && <ConditionValue condition={c('carrier')!} />}
              {c('dimension_variation') && (
                <>
                  <br />
                  <ConditionValue condition={c('dimension_variation')!} />
                </>
              )}
              <br />
              <span className="muted">
                設備上の工程数上限：{c('stage_limit') ? <ConditionValue condition={c('stage_limit')!} /> : '—'}
              </span>
            </dd>
            <dt>生産速度・量産</dt>
            <dd>
              {c('speed') && <ConditionValue condition={c('speed')!} />}・{c('mass_production') && <ConditionValue condition={c('mass_production')!} />}
            </dd>
          </dl>
        </div>
        <div className="premise__policies">
          <h3 className="sub-title">設計方針</h3>
          <ol className="policy-list">
            {project.policies.map((pol) => (
              <li key={pol.id} className="policy">
                <p className="policy__statement">
                  {pol.kind === 'tradeoff' && <Tag tone="muted">トレードオフ</Tag>} {pol.statement}
                </p>
                <p className="policy__reason">{pol.reason}</p>
                <p className="policy__links">
                  {pol.stageIds.map((sid) => (
                    <button key={sid} type="button" className="chip-link" onClick={() => onSelectStage(sid)}>
                      工程 {getStage(sid)?.order}：{getStage(sid)?.name}
                    </button>
                  ))}
                  {pol.riskIds.map((rid) => (
                    <button key={rid} type="button" className="chip-link chip-link--risk" onClick={() => onSelectRisk(rid)}>
                      {rid} {getRisk(rid)?.title}
                    </button>
                  ))}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <details className="premise__details" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
        <summary>詳細条件を展開（値・状態・出典・注記）</summary>
        <table className="table">
          <thead>
            <tr>
              <th scope="col">分類</th>
              <th scope="col">項目</th>
              <th scope="col">値</th>
              <th scope="col">状態</th>
              <th scope="col">出典</th>
              <th scope="col">注記</th>
            </tr>
          </thead>
          <tbody>
            {categoryOrder.flatMap((cat) =>
              project.conditions
                .filter((cd) => cd.category === cat)
                .map((cd, i, arr) => (
                  <tr key={cd.id}>
                    {i === 0 && (
                      <th scope="rowgroup" rowSpan={arr.length} className="table__group">
                        {conditionCategoryLabel[cat]}
                      </th>
                    )}
                    <td>{cd.label}</td>
                    <td>
                      <ConditionValue condition={cd} />
                    </td>
                    <td>{conditionStateLabel[cd.state]}</td>
                    <td>
                      <EvidenceRefs refs={cd.sourceRefs} empty="出典なし" />
                    </td>
                    <td className="muted">{cd.note}</td>
                  </tr>
                )),
            )}
          </tbody>
        </table>
        <p className="muted small">
          案件共通の条件です。工程固有の条件は各工程の詳細に表示します。「記録あり」は架空資料に記録されていることを指し、実機で確認した事実を表しません。
        </p>
      </details>
    </section>
  );
}

function readSession(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
