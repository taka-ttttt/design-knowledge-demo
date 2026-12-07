import { GitCompareArrows } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { getProjectIssues, getRiskMap, listProjects } from '@/data/repository';
import { AboutSection } from '@/features/project/AboutSection';
import { RisksSection } from '@/features/project/RisksSection';
import { ReuseSection } from '@/features/project/ReuseSection';
import { ProcessSection } from '@/features/risk-map/ProcessSection';
import {
  normalizeSelection,
  selectPart,
  selectRisk,
  selectStage,
  toSearchParams,
  type RiskFilter,
  type Selection,
} from '@/features/risk-map/selection';

const chapters = [
  { id: 'about', label: 'この端子について' },
  { id: 'process', label: '工程とリスク' },
  { id: 'risks', label: 'リスクと設計判断' },
  { id: 'reuse', label: '次に使うとき' },
];

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/**
 * S02 案件ページ（S03 工程詳細を内包）。
 * 設計者が他人の案件を理解する順番：①目的・目標形状・要求 → ②工程とリスク → ③設計判断 → ④流用時の確認。
 */
export function ProjectDetailPage() {
  // 他ページから章を指定して来た場合（state.scrollTo）、その章へ移動する。ハッシュルーティングと衝突しないよう # は使わない
  const location = useLocation();
  const scrollTo = (location.state as { scrollTo?: string } | null)?.scrollTo;
  useEffect(() => {
    if (scrollTo) document.getElementById(scrollTo)?.scrollIntoView({ block: 'start' });
  }, [scrollTo, location.key]);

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
      <section role="alert" className="mx-auto max-w-xl py-16 text-center">
        <h1 className="text-2xl font-bold">案件が見つかりません</h1>
        <p className="text-muted-foreground mt-2">「{projectId}」に該当する案件は登録済みのデモデータにありません。</p>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/projects">案件ライブラリへ戻る</Link>
        </Button>
      </section>
    );
  }

  const { project } = map;
  const issues = getProjectIssues(project.id);
  const view = params.get('view') === 'list' ? 'list' : 'map';
  // 選択はURLに保持（replace：選択操作で履歴を増やさない）
  const update = (next: Selection, nextView: 'map' | 'list' = view) => {
    const p = toSearchParams(next);
    if (nextView === 'list') p.set('view', 'list');
    setParams(p, { replace: true, preventScrollReset: true });
  };
  const onSelectStage = (id: string) => {
    // リスク表示中に同じ工程を押したら、その工程の中身を表示する
    if (id === selection.stageId && selection.riskId) return update({ ...selection, riskId: undefined });
    update(selectStage(map, selection, id));
  };
  const onSelectRisk = (id: string) => update(selectRisk(map, selection, id));
  const onSelectRiskAndShow = (id: string) => {
    update(selectRisk(map, { ...selection, riskId: undefined }, id), 'map');
    requestAnimationFrame(() => scrollToId('process'));
  };
  const onSelectPart = (id: string) => update(selectPart(selection, id));
  const onFilter = (filter: RiskFilter) => update({ ...selection, filter });
  const onClear = () => update({ filter: 'all' });
  const other = listProjects().find((p) => p.id !== project.id);

  return (
    <div>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/projects">案件ライブラリ</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{project.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
            <Badge variant="outline" className="font-mono">
              {project.id}
            </Badge>
            <Badge variant="caution">架空案件</Badge>
          </div>
        </div>
        {other && (
          <Button asChild variant="outline">
            <Link to={`/compare?base=${project.id}&target=${other.id}`}>
              <GitCompareArrows />
              {other.title}と条件を比較
            </Link>
          </Button>
        )}
      </header>

      <nav aria-label="ページ内の章" className="bg-background/95 sticky top-14 z-30 -mx-6 mt-4 border-b px-6 backdrop-blur">
        <ol className="flex gap-1">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => scrollToId(c.id)}
                className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium"
              >
                <span className="bg-muted text-foreground grid size-5 place-items-center rounded-full text-[11px] font-bold">{i + 1}</span>
                {c.label}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {selection.notices.length > 0 && (
        <Alert variant="caution" className="mt-4">
          <AlertDescription>
            {selection.notices.map((n) => (
              <p key={n}>{n}</p>
            ))}
          </AlertDescription>
        </Alert>
      )}

      <div className="mt-8 space-y-16">
        <AboutSection project={project} onSelectRisk={onSelectRiskAndShow} />
        <ProcessSection
          project={project}
          map={map}
          selection={selection}
          view={view}
          onView={(v) => update(selection, v)}
          onSelectStage={onSelectStage}
          onSelectRisk={onSelectRisk}
          onSelectPart={onSelectPart}
          onFilter={onFilter}
          onClear={onClear}
          onShowStage={() => update({ ...selection, riskId: undefined })}
        />
        <RisksSection map={map} />
        <ReuseSection project={project} issues={issues} />
      </div>
    </div>
  );
}
