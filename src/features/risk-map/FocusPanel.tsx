import { ArrowLeft, ArrowRight, MousePointerClick, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { FigureView } from '@/components/FigureView';
import {
  ConditionValue,
  coverageSymbol,
  coverageText,
  EvidenceRefs,
  ProgressBadge,
  RecognitionBadge,
  recognitionSymbol,
  ResidualBadge,
} from '@/components/status';
import { Button } from '@/components/ui/button';
import { getIssue, getPart, getStage, getStageDetail, type RiskMapView } from '@/data/repository';
import { certaintyLabel, operationTypeLabel } from '@/domain/labels';
import type { Project, Risk } from '@/domain/types';
import { cn } from '@/lib/utils';
import type { Selection } from './selection';

interface Props {
  project: Project;
  map: RiskMapView;
  selection: Selection;
  onSelectStage: (stageId: string) => void;
  onSelectRisk: (riskId: string) => void;
  onSelectPart: (partId: string) => void;
  onClear: () => void;
  onShowStage: () => void;
  onOpenDecision: (issueId: string) => void;
}

/** マップの直下に1枚だけ出す説明。リスク選択時はリスクの筋道、工程選択時は工程の中身を示す */
export function FocusPanel(props: Props) {
  const { map, selection } = props;
  const risk = selection.riskId ? map.risks.find((r) => r.id === selection.riskId) : undefined;
  if (risk) return <RiskFocus {...props} risk={risk} />;
  if (selection.stageId) return <StageFocus {...props} stageId={selection.stageId} />;
  return (
    <div className="text-muted-foreground flex items-center gap-3 rounded-xl border border-dashed px-5 py-4 text-sm">
      <MousePointerClick className="size-5 shrink-0" aria-hidden="true" />
      工程またはリスクを選ぶと、ここに説明が出ます。リスクは「何が起きうるか → なぜ気にしたか → どこに効くか → どう対処したか」の順に読めます。
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-muted-foreground text-sm font-medium">{label}</dt>
      <dd className="text-[15px]">{children}</dd>
    </div>
  );
}

function PanelShell({ eyebrow, title, actions, children, testId }: { eyebrow: ReactNode; title: ReactNode; actions?: ReactNode; children: ReactNode; testId: string }) {
  return (
    <section data-testid={testId} aria-live="polite" className="bg-card rounded-xl border shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div>
          <p className="text-muted-foreground text-xs">{eyebrow}</p>
          <h3 className="mt-0.5 text-lg font-bold">{title}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </header>
      <div className="px-5 py-2">{children}</div>
    </section>
  );
}

function RiskFocus({ project, risk, onClear, onShowStage, onOpenDecision, selection }: Props & { risk: Risk }) {
  const attention = risk.attentionStageIds.map(getStage).filter(Boolean);
  const requirements = project.background.requirements.filter((r) => r.riskIds.includes(risk.id));
  const stage = selection.stageId ? getStage(selection.stageId) : undefined;
  return (
    <PanelShell
      testId="risk-focus"
      eyebrow={<>選択中のリスク・<span className="font-mono">{risk.id}</span></>}
      title={risk.title}
      actions={
        <>
          {stage && (
            <Button variant="outline" size="sm" onClick={onShowStage}>
              工程{stage.order}「{stage.name}」の中身を見る
            </Button>
          )}
          <Button variant="ghost" size="icon-sm" onClick={onClear} aria-label="選択を解除">
            <X />
          </Button>
        </>
      }
    >
      <dl className="divide-y">
        <Row label="何が起きうるか">
          <p>{risk.phenomenon}</p>
          <p className="text-muted-foreground mt-1 text-sm">対象部位：{risk.partIds.map((id) => getPart(id)?.label ?? id).join('、')}</p>
        </Row>
        <Row label="なぜ気にしたか">
          <div className="mb-1.5">
            <RecognitionBadge value={risk.recognition} />
          </div>
          <p>{risk.rationale}</p>
          {requirements.length > 0 && (
            <p className="text-muted-foreground mt-1 text-sm">
              損なうおそれのある要求：{requirements.map((r) => r.item).join('、')}
            </p>
          )}
          <EvidenceRefs refs={risk.sourceRefs} className="mt-1.5" />
        </Row>
        <Row label="どこで生まれ、どこに効くか">
          <ol className="space-y-2">
            {attention.map((s) => (
              <li key={s!.id} className="flex gap-2">
                <span className="bg-primary text-primary-foreground h-fit shrink-0 rounded px-1.5 text-xs leading-5 font-semibold">着目</span>
                <span>
                  工程{s!.order} {s!.name}
                </span>
              </li>
            ))}
            {risk.impactLinks.map((l) => {
              const s = getStage(l.stageId);
              return (
                <li key={l.stageId} className="flex gap-2">
                  <span className="border-primary text-primary h-fit shrink-0 rounded border border-dashed px-1.5 text-xs leading-[18px] font-semibold">
                    影響先
                  </span>
                  <span>
                    工程{s?.order} {s?.name}
                    <span className="text-muted-foreground">（{certaintyLabel[l.certainty]}）</span>
                    <span className="text-muted-foreground block text-sm">{l.explanation}</span>
                  </span>
                </li>
              );
            })}
            {risk.impactLinks.length === 0 && <li className="text-muted-foreground text-sm">他工程への影響の記録はありません。</li>}
          </ol>
        </Row>
        <Row label="どう対処したか">
          <div className="mb-1.5">
            <ProgressBadge value={risk.progress} />
          </div>
          {risk.issueIds.length === 0 ? (
            <p className="text-muted-foreground text-sm">対応する検討課題の記録はありません。</p>
          ) : (
            <ul className="space-y-1">
              {risk.issueIds.map((id) => (
                <li key={id}>
                  <Button variant="link" className="h-auto p-0 text-[15px] whitespace-normal" onClick={() => onOpenDecision(id)}>
                    <span className="font-mono text-xs">{id}</span>
                    {getIssue(id)?.title}
                    <ArrowRight className="size-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Row>
        <Row label="残っていること">
          <div className="mb-1.5">
            <ResidualBadge value={risk.residual.state} />
          </div>
          <p>{risk.residual.description}</p>
        </Row>
      </dl>
    </PanelShell>
  );
}

function StageFocus({ map, stageId, selection, onSelectStage, onSelectRisk, onSelectPart, onClear }: Props & { stageId: string }) {
  const detail = getStageDetail(stageId);
  if (!detail) return null;
  const { stage, prev, next, parts, figures, attention, impacts } = detail;
  const byPart = (r: Risk) => !selection.partId || r.partIds.includes(selection.partId);
  const shownAttention = attention.filter(byPart);
  const shownImpacts = impacts.filter((i) => byPart(i.risk));
  const total = map.stages.length;
  return (
    <PanelShell
      testId="stage-focus"
      eyebrow={<>選択中の工程（{stage.order}/{total}）・<span className="font-mono">{stage.id}</span></>}
      title={<>工程{stage.order} {stage.name}</>}
      actions={
        <>
          <Button variant="outline" size="sm" disabled={!prev} onClick={() => prev && onSelectStage(prev.id)}>
            <ArrowLeft />
            前の工程
          </Button>
          <Button variant="outline" size="sm" disabled={!next} onClick={() => next && onSelectStage(next.id)}>
            次の工程
            <ArrowRight />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onClear} aria-label="選択を解除">
            <X />
          </Button>
        </>
      }
    >
      <div className="grid gap-6 py-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          {figures[0] && (
            <FigureView figure={figures[0]} frameClassName="border" selectedPartId={selection.partId} onSelectPart={onSelectPart} />
          )}
          {parts.length > 0 && (
            <p className="text-muted-foreground mt-2 text-xs">図の部位ラベルを押すと、その部位のリスクに絞り込めます。</p>
          )}
        </div>
        <div className="space-y-5">
          <dl className="grid grid-cols-[6rem_1fr] gap-x-4 gap-y-1.5 text-sm">
            <dt className="text-muted-foreground">目的</dt>
            <dd>{stage.purpose}</dd>
            <dt className="text-muted-foreground">入力 → 出力</dt>
            <dd>
              {stage.inputSummary} → {stage.outputSummary}
            </dd>
            <dt className="text-muted-foreground">加工</dt>
            <dd>{stage.operationTypes.map((o) => operationTypeLabel[o]).join('・')}</dd>
          </dl>

          <div>
            <h4 className="mb-1.5 text-sm font-semibold">この工程の条件</h4>
            {stage.conditions.length === 0 ? (
              <p className="text-muted-foreground text-sm">工程固有の条件の記録はありません（案件共通の条件は「この端子について」を参照）。</p>
            ) : (
              <dl className="divide-y rounded-lg border text-sm">
                {stage.conditions.map((c) => (
                  <div key={c.id} className="grid grid-cols-[9rem_1fr] gap-3 px-3 py-2">
                    <dt className="text-muted-foreground">{c.label}</dt>
                    <dd>
                      <ConditionValue condition={c} />
                      {c.note && <span className="text-muted-foreground block text-xs">{c.note}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div>
            <h4 className="mb-1.5 flex flex-wrap items-center gap-2 text-sm font-semibold">
              この工程に関係するリスク
              {selection.partId && (
                <Button variant="secondary" size="sm" className="h-6 px-2 text-xs" onClick={() => onSelectPart(selection.partId!)}>
                  部位：{getPart(selection.partId)?.label} で絞り込み中 <X className="size-3" />
                </Button>
              )}
            </h4>
            <ul className="space-y-1.5 text-sm">
              {shownAttention.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => onSelectRisk(r.id)} className="hover:text-primary text-left">
                    <span className="text-muted-foreground mr-1">{recognitionSymbol[r.recognition]}</span>
                    <span className="text-muted-foreground mr-1 font-mono text-xs">{r.id}</span>
                    <span className="font-medium underline-offset-2 hover:underline">{r.title}</span>
                    <span className="text-muted-foreground">（この工程で着目）</span>
                  </button>
                </li>
              ))}
              {shownImpacts.map(({ risk, link }) => (
                <li key={risk.id}>
                  <button type="button" onClick={() => onSelectRisk(risk.id)} className="hover:text-primary text-left">
                    <span className="text-muted-foreground mr-1">↳</span>
                    <span className="text-muted-foreground mr-1 font-mono text-xs">{risk.id}</span>
                    <span className="font-medium underline-offset-2 hover:underline">{risk.title}</span>
                    <span className="text-muted-foreground">（他工程からの影響・{certaintyLabel[link.certainty]}）</span>
                  </button>
                </li>
              ))}
              {shownAttention.length + shownImpacts.length === 0 && (
                <li className="text-muted-foreground">
                  {selection.partId ? 'この部位に関係するリスクの記録はありません。' : 'この工程に関係するリスクの記録はありません。'}
                </li>
              )}
            </ul>
            <p className={cn('text-muted-foreground mt-3 text-xs')} data-coverage={stage.coverage}>
              記録範囲：<span aria-hidden="true">{coverageSymbol[stage.coverage]} </span>
              {coverageText[stage.coverage]}。{stage.coverageNote} <EvidenceRefs refs={stage.coverageSourceRefs} />
            </p>
          </div>
        </div>
      </div>
    </PanelShell>
  );
}
