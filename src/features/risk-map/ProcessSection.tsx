import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { getStage, type RiskMapView } from '@/data/repository';
import type { Project } from '@/domain/types';
import { SectionHeading } from '@/features/project/SectionHeading';
import { DieOverview } from './DieOverview';
import { FocusPanel } from './FocusPanel';
import { RiskMap } from './RiskMap';
import { RiskTable } from './RiskTable';
import { matchesFilter, riskFilterDescription, riskFilterLabel, type RiskFilter, type Selection } from './selection';

interface Props {
  project: Project;
  map: RiskMapView;
  selection: Selection;
  view: 'map' | 'list';
  onView: (v: 'map' | 'list') => void;
  onSelectStage: (stageId: string) => void;
  onSelectRisk: (riskId: string) => void;
  onSelectPart: (partId: string) => void;
  onFilter: (f: RiskFilter) => void;
  onClear: () => void;
  onShowStage: () => void;
}

/** 2. どう作るか：設計方針 → 工程の流れとリスク（マップ／一覧）→ 選択した対象の説明 */
export function ProcessSection(props: Props) {
  const { project, map, selection, view, onView, onFilter } = props;
  const visibleCount = map.risks.filter((r) => matchesFilter(r, selection.filter)).length;
  const hiddenCount = map.uniqueRiskCount - visibleCount;

  return (
    <section id="process" aria-labelledby="process-h" className="scroll-mt-28">
      <SectionHeading
        id="process-h"
        step={2}
        title="どう作るか：工程の流れとリスク"
        lead="要求を満たすための工程の組み立てと、各工程で何に気をつけたか。"
      />

      <div className="bg-muted/50 mb-6 rounded-xl border px-5 py-4">
        <h3 className="mb-2 text-sm font-semibold">設計方針</h3>
        <ul className="grid gap-x-8 gap-y-2.5 md:grid-cols-2 xl:grid-cols-3">
          {project.policies.map((p) => (
            <li key={p.id} className="text-sm">
              <p className="font-medium">
                {p.kind === 'tradeoff' && (
                  <Badge variant="outline" className="mr-1.5 align-[1px] font-normal">
                    トレードオフ
                  </Badge>
                )}
                {p.statement}
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {p.reason}
                {p.stageIds.length > 0 && <>（{p.stageIds.map((s) => `工程${getStage(s)?.order}`).join('・')}）</>}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <DieOverview projectId={project.id} selection={selection} onSelectStage={props.onSelectStage} />

      <Tabs value={view} onValueChange={(v) => onView(v as 'map' | 'list')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="map">工程マップ</TabsTrigger>
            <TabsTrigger value="list">リスク一覧</TabsTrigger>
          </TabsList>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-muted-foreground text-sm" aria-live="polite" data-testid="risk-count">
              記録されたリスク {map.uniqueRiskCount}件
              {hiddenCount > 0 && <>（{hiddenCount}件を絞り込みで非表示）</>}
            </p>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={selection.filter}
              onValueChange={(v) => onFilter((v || 'all') as RiskFilter)}
              aria-label="リスクの絞り込み"
            >
              {(Object.keys(riskFilterLabel) as RiskFilter[]).map((f) => (
                <ToggleGroupItem key={f} value={f} title={riskFilterDescription[f]} className="flex-none px-3">
                  {riskFilterLabel[f]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {(selection.stageId || selection.riskId || selection.filter !== 'all') && (
              <Button variant="ghost" size="sm" onClick={props.onClear}>
                選択を解除して全体表示
              </Button>
            )}
          </div>
        </div>
        <p className="text-muted-foreground mt-1 text-xs">
          ◇ 事前に懸念したリスク　◆ 実際に起きて記録されたリスク
          {view === 'map' && '　点線 ＝ 他工程からの影響（リスクを選ぶと矢印で表示）'}
        </p>
        <TabsContent value="map" className="mt-1">
          <RiskMap map={map} selection={selection} onSelectStage={props.onSelectStage} onSelectRisk={props.onSelectRisk} />
        </TabsContent>
        <TabsContent value="list" className="mt-3">
          <RiskTable map={map} selection={selection} />
        </TabsContent>
      </Tabs>

      {map.projectRisks.length > 0 && (
        <p className="text-muted-foreground mt-3 text-sm">工程横断のリスク：{map.projectRisks.map((r) => `${r.id} ${r.title}`).join('、')}</p>
      )}

      {/* 一覧では各行から詳細へ直接移るため、選択内容の説明パネルはマップ表示のときだけ出す */}
      {view === 'map' && (
        <div className="mt-4">
          <FocusPanel {...props} />
        </div>
      )}
    </section>
  );
}
