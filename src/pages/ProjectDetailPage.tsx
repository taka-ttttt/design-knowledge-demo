import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Breadcrumb, SyntheticNote } from '../components/ui';
import { getRiskMap, listProjects } from '../data/repository';
import { PremiseSection } from '../features/risk-map/PremiseSection';
import { RiskDetailPanel } from '../features/risk-map/RiskDetailPanel';
import { RiskMap } from '../features/risk-map/RiskMap';
import { RiskTable } from '../features/risk-map/RiskTable';
import {
  normalizeSelection,
  selectPart,
  selectRisk,
  selectStage,
  toSearchParams,
  type RiskFilter,
  type Selection,
} from '../features/risk-map/selection';
import { StageDetailPanel } from '../features/risk-map/StageDetailPanel';

/** S02 案件概要・工程リスクマップ（S03 工程詳細を内包） */
export function ProjectDetailPage() {
  const { projectId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const map = getRiskMap(projectId);

  const selection = useMemo(
    () =>
      map &&
      normalizeSelection(map, {
        stage: params.get('stage'),
        risk: params.get('risk'),
        part: params.get('part'),
        filter: params.get('filter'),
      }),
    [map, params],
  );

  if (!map || !selection) {
    return (
      <section className="empty-state" role="alert">
        <h1>案件が見つかりません</h1>
        <p>「{projectId}」に該当する案件は登録済みデモデータにありません。</p>
        <p>
          <Link to="/projects">案件ライブラリへ戻る</Link>
        </p>
      </section>
    );
  }

  const { project } = map;
  // 選択はURLに保持（replace：選択操作で履歴を増やさない。戻る操作で直前の画面の選択状態を復元）
  const update = (next: Selection) => setParams(toSearchParams(next), { replace: true });
  const onSelectStage = (id: string | undefined) => update(id ? selectStage(map, selection, id) : { filter: selection.filter });
  const onSelectRisk = (id: string | undefined) => update(selectRisk(map, selection, id));
  const onSelectPart = (id: string) => update(selectPart(selection, id));
  const onFilter = (filter: RiskFilter) => update({ ...selection, filter });
  const other = listProjects().find((p) => p.id !== project.id);
  const selectedRisk = map.risks.find((r) => r.id === selection.riskId);

  return (
    <div className="project-detail">
      <Breadcrumb items={[{ label: '案件ライブラリ', to: '/projects' }, { label: `案件${project.code}：${project.title}` }]} />
      <header className="project-detail__header">
        <div>
          <h1>
            案件{project.code}：{project.title} <span className="id-label">{project.id}</span>
          </h1>
          <p className="page-lead">{project.productSummary}</p>
        </div>
        <div className="project-detail__actions">
          {other && (
            <Link className="button" to={`/compare?base=${project.id}&target=${other.id}`}>
              条件差を比較
            </Link>
          )}
        </div>
      </header>
      <SyntheticNote>架空のデモ案件です。実在の設計・実測ではありません。</SyntheticNote>
      {selection.notices.length > 0 && (
        <div className="notice" role="status">
          {selection.notices.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </div>
      )}

      <PremiseSection project={project} onSelectStage={(id) => onSelectStage(id)} onSelectRisk={(id) => onSelectRisk(id)} />
      <RiskMap map={map} selection={selection} onSelectStage={onSelectStage} onSelectRisk={onSelectRisk} onFilter={onFilter} />

      <div className="project-detail__lower">
        {selection.stageId ? (
          <StageDetailPanel
            stageId={selection.stageId}
            selection={selection}
            onSelectStage={onSelectStage}
            onSelectRisk={(id) => onSelectRisk(id)}
            onSelectPart={onSelectPart}
          />
        ) : (
          <section className="panel panel--placeholder" aria-label="工程の詳細">
            <h2 className="section-title">工程の詳細</h2>
            <p className="muted">工程を選択すると、加工前後の形状・目的・工程固有条件・対象部位・関係するリスクを表示します。キーボードでは ← → で工程を移動できます。</p>
          </section>
        )}
        <RiskDetailPanel risk={selectedRisk} onClose={() => onSelectRisk(undefined)} />
      </div>

      <RiskTable map={map} selection={selection} onSelectRisk={(id) => onSelectRisk(id)} onClearStage={() => onSelectStage(undefined)} />
    </div>
  );
}
