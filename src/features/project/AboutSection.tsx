import { ChevronDown, CircleAlert } from 'lucide-react';
import { useState } from 'react';
import { FigureView } from '@/components/FigureView';
import { ConditionValue, EvidenceRefs, Missing } from '@/components/status';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getFigure, getPart, getRisk } from '@/data/repository';
import { conditionCategoryLabel } from '@/domain/labels';
import type { ConditionCategory, Project } from '@/domain/types';
import { SectionHeading } from './SectionHeading';

/** 制約として一覧に出す条件（製品形状・重点品質は上の説明と重なるため除く） */
const constraintKeys = ['material', 'thickness', 'carrier', 'stage_limit', 'speed'];

/**
 * 1. この端子について：用途 → 目標形状 → 要求仕様のポイント → 形状と要求から来る難しさ → 制約。
 * 設計判断・残留事項はここに書かない（後段の「設計判断」と重複させない）。
 */
export function AboutSection({ project, onSelectRisk }: { project: Project; onSelectRisk: (riskId: string) => void }) {
  const bg = project.background;
  const fig = getFigure(bg.targetShape.figureId);
  const [openAll, setOpenAll] = useState(false);
  const constraints = constraintKeys
    .map((k) => project.conditions.find((c) => c.key === k))
    .filter((c): c is NonNullable<typeof c> => !!c);
  const grouped = project.conditions.reduce<Record<string, typeof project.conditions>>((acc, c) => {
    (acc[c.category] ??= []).push(c);
    return acc;
  }, {});

  return (
    <section id="about" aria-labelledby="about-h" className="scroll-mt-28">
      <SectionHeading id="about-h" step={1} title="この端子について" lead="どこで何に使われ、どんな形を、なぜその精度で狙っているのか。" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* 目標形状 */}
        <Card className="gap-4 self-start py-5 lg:sticky lg:top-28">
          <CardContent className="flex flex-col gap-4 px-5">
            <div>
              <h3 className="font-semibold">目標形状</h3>
              <p className="text-muted-foreground mt-1 text-sm">{bg.targetShape.summary}</p>
            </div>
            {fig && <FigureView figure={fig} frameClassName="border" caption={`${fig.kindLabel}・模式図（実寸ではない）`} />}
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              {bg.targetShape.features.map((f) => (
                <div key={f.label} className="contents">
                  <dt className="text-muted-foreground">{f.label}</dt>
                  <dd>
                    {f.value}
                    {f.note && <span className="text-muted-foreground text-xs">　{f.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* 用途 */}
          <div>
            <h3 className="font-semibold">用途と使われ方</h3>
            <p className="mt-1.5 text-[15px]">{bg.application}</p>
            <p className="text-muted-foreground mt-1 text-sm">{bg.usage}</p>
          </div>

          {/* 要求仕様のポイント */}
          <div>
            <h3 className="font-semibold">要求仕様のポイント</h3>
            <ol className="mt-2 divide-y rounded-lg border bg-card">
              {bg.requirements.map((rq, i) => (
                <li key={rq.id} data-requirement-id={rq.id} className="grid grid-cols-[1.75rem_1fr] gap-x-2 p-4">
                  <span className="bg-primary/10 text-primary grid size-6 place-items-center rounded-full text-xs font-bold">{i + 1}</span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <span className="font-semibold">{rq.item}</span>
                      <span className="text-sm">
                        <span className="text-muted-foreground">狙い：</span>
                        {rq.target}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm">{rq.why}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs">
                      {rq.partIds.length > 0 && (
                        <span className="text-muted-foreground">部位：{rq.partIds.map((id) => getPart(id)?.label ?? id).join('、')}</span>
                      )}
                      {rq.riskIds.length > 0 && (
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="text-muted-foreground">損なうおそれ：</span>
                          {rq.riskIds.map((id) => (
                            <Button key={id} variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => onSelectRisk(id)}>
                              {id} {getRisk(id)?.title}
                            </Button>
                          ))}
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* 難しさ */}
          <div>
            <h3 className="font-semibold">形状と要求から来る難しさ</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {bg.challenges.map((c) => (
                <li key={c} className="flex gap-2">
                  <CircleAlert className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 制約 */}
          <div>
            <h3 className="font-semibold">材料と製造上の制約</h3>
            <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
              {constraints.map((c) => (
                <div key={c.id}>
                  <dt className="text-muted-foreground text-xs">{c.label}</dt>
                  <dd>
                    <ConditionValue condition={c} />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs">
              <EvidenceRefs refs={bg.sourceRefs} />
            </p>
          </div>
        </div>
      </div>

      <Collapsible open={openAll} onOpenChange={setOpenAll} className="mt-4">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            <ChevronDown className={openAll ? 'rotate-180 transition-transform' : 'transition-transform'} />
            すべての前提条件と出典を見る（{project.conditions.length}件）
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Card className="mt-2 py-2">
            <CardContent className="px-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-28">分類</TableHead>
                    <TableHead className="w-44">項目</TableHead>
                    <TableHead>値・状態</TableHead>
                    <TableHead>出典</TableHead>
                    <TableHead>注記</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(grouped).flatMap(([cat, conds]) =>
                    conds.map((c, i) => (
                      <TableRow key={c.id}>
                        <TableCell className="text-muted-foreground">{i === 0 ? conditionCategoryLabel[cat as ConditionCategory] : ''}</TableCell>
                        <TableCell className="font-medium">{c.label}</TableCell>
                        <TableCell>
                          <ConditionValue condition={c} />
                        </TableCell>
                        <TableCell>{c.sourceRefs.length ? <EvidenceRefs refs={c.sourceRefs} /> : <Missing>出典なし</Missing>}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">{c.note}</TableCell>
                      </TableRow>
                    )),
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
