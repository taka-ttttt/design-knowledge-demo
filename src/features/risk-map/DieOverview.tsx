/*
 * 金型の全体像：ストリップレイアウトと金型レイアウト（架空・模式）。
 * 図の上に工程ごとの透明なボタンを重ね、工程マップと同じ選択状態（URL）で強調する。
 * リスク選択中は着目工程を実線、影響先を点線で示す。
 */
import { assetUrl } from '@/app/assetUrl';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getProcessLayout, getRisk, getStage } from '@/data/repository';
import type { Figure, ProcessLayout } from '@/domain/types';
import { cn } from '@/lib/utils';
import type { Selection } from './selection';

interface Props {
  projectId: string;
  selection: Selection;
  onSelectStage: (stageId: string) => void;
}

export function DieOverview({ projectId, selection, onSelectStage }: Props) {
  const data = getProcessLayout(projectId);
  if (!data) return null;
  const { layout, strip, die } = data;
  const risk = selection.riskId ? getRisk(selection.riskId) : undefined;
  const roleOf = (stageId: string): 'selected' | 'attention' | 'impact' | null => {
    if (risk) {
      if (risk.attentionStageIds.includes(stageId)) return 'attention';
      if (risk.impactLinks.some((l) => l.stageId === stageId)) return 'impact';
      return null;
    }
    return selection.stageId === stageId ? 'selected' : null;
  };

  return (
    <Card className="mb-6 gap-0 py-0" data-testid="die-overview">
      <CardContent className="grid gap-6 p-5 xl:grid-cols-[minmax(0,1fr)_17rem]">
        <Tabs defaultValue="strip">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">金型の全体像</h3>
            <TabsList>
              <TabsTrigger value="strip">ストリップレイアウト</TabsTrigger>
              <TabsTrigger value="die">金型レイアウト</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="strip" className="mt-3">
            <LayoutFigure figure={strip} layout={layout} roleOf={roleOf} onSelectStage={onSelectStage} />
          </TabsContent>
          <TabsContent value="die" className="mt-3">
            <LayoutFigure figure={die} layout={layout} roleOf={roleOf} onSelectStage={onSelectStage} />
          </TabsContent>
          <p className="text-muted-foreground mt-1.5 text-xs">
            {strip.kindLabel.replace(/（.*/, '')}・{die.kindLabel.replace(/（.*/, '')}とも架空の模式図（実寸・実構造ではない）。図の工程を押すと、下の工程マップでその工程を選べます。
          </p>
        </Tabs>
        <dl className="space-y-3 text-sm xl:border-l xl:pl-5">
          {layout.notes.map((n) => (
            <div key={n.label}>
              <dt className="text-muted-foreground text-xs">{n.label}</dt>
              <dd>{n.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

function LayoutFigure({
  figure,
  layout,
  roleOf,
  onSelectStage,
}: {
  figure: Figure;
  layout: ProcessLayout;
  roleOf: (stageId: string) => 'selected' | 'attention' | 'impact' | null;
  onSelectStage: (stageId: string) => void;
}) {
  const W = figure.viewBox.width;
  return (
    <figure className="relative mx-auto max-w-[920px]">
      <img src={assetUrl(figure.src)} alt={figure.alt} className="block w-full rounded-md border bg-white" />
      {layout.stations.map((st) => {
        const stage = getStage(st.stageId);
        const role = roleOf(st.stageId);
        return (
          <button
            key={st.stageId}
            type="button"
            data-layout-stage-id={st.stageId}
            data-role={role ?? undefined}
            aria-pressed={role === 'selected'}
            aria-label={`工程${stage?.order} ${stage?.name}を工程マップで選ぶ`}
            onClick={() => onSelectStage(st.stageId)}
            className={cn(
              'absolute inset-y-[12%] rounded-md transition-colors hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              role === 'selected' && 'bg-primary/8 ring-primary ring-2',
              role === 'attention' && 'bg-primary/8 ring-primary ring-2',
              role === 'impact' && 'border-primary border-2 border-dashed',
            )}
            style={{ left: `${((st.cx - layout.pitch / 2) / W) * 100}%`, width: `${(layout.pitch / W) * 100}%` }}
          />
        );
      })}
    </figure>
  );
}
