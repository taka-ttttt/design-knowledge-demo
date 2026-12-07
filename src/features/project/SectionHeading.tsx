/** 案件ページの章見出し。番号は読む順番を示す */
export function SectionHeading({ id, step, title, lead }: { id: string; step: number; title: string; lead?: string }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="bg-foreground text-background mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold" aria-hidden="true">
        {step}
      </span>
      <div>
        <h2 id={id} className="text-xl font-bold tracking-tight">
          {title}
        </h2>
        {lead && <p className="text-muted-foreground mt-0.5 text-sm">{lead}</p>}
      </div>
    </div>
  );
}
