import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FigureView } from '@/components/FigureView';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { getCondition, getFigure, getProjectRisks, listProjects } from '@/data/repository';

/** S01 案件一覧：どんな端子で、何が要求された案件かで選べるようにする */
export function ProjectsPage() {
  const projects = listProjects();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">案件ライブラリ</h1>
        <p className="text-muted-foreground mt-1">
          過去の金型設計案件を、端子の目的・要求から読み、工程ごとのリスクと設計判断までたどれます。
        </p>
      </div>
      <ul className="grid gap-5 lg:grid-cols-2">
        {projects.map((p) => {
          const fig = getFigure(p.figureIds[0]);
          const mat = getCondition(`${p.code}-C-MAT`);
          const thk = getCondition(`${p.code}-C-THK`);
          const riskCount = getProjectRisks(p.id).length;
          return (
            <li key={p.id} className="h-full">
              <Card data-project-id={p.id} className="h-full gap-4">
                <CardHeader>
                  <div className="text-muted-foreground flex items-center gap-2 text-xs">
                    <span className="font-mono">{p.id}</span>
                    <span>架空案件</span>
                  </div>
                  <CardTitle className="text-xl">{p.title}</CardTitle>
                  <p className="text-muted-foreground text-sm">{p.background.application}</p>
                </CardHeader>
                <CardContent className="grid flex-1 grid-cols-[minmax(0,200px)_1fr] gap-5">
                  {fig && <FigureView figure={fig} hideMarkers caption={false} frameClassName="border" />}
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-muted-foreground mb-1.5 text-xs font-medium">要求仕様のポイント</h3>
                      <ul className="space-y-1 text-sm">
                        {p.background.requirements.map((r) => (
                          <li key={r.id} className="flex gap-2">
                            <span className="bg-primary mt-2 size-1.5 shrink-0 rounded-full" aria-hidden="true" />
                            <span>
                              <span className="font-medium">{r.item}</span>
                              <span className="text-muted-foreground">：{r.target}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary">
                        {String(mat?.value)}／{String(thk?.value)} {thk?.unit}
                      </Badge>
                      <Badge variant="secondary">{p.stageIds.length}工程</Badge>
                      <Badge variant="secondary">記録されたリスク {riskCount}件</Badge>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild>
                    <Link to={`/projects/${p.id}`}>
                      案件を開く
                      <ArrowRight />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
