import { ConditionValue } from '@/components/status';
import type { Issue, Project } from '@/domain/types';
import { SectionHeading } from './SectionHeading';

/** 4. 次に同種の設計をするとき：この案件の判断を流用する前に、自分の条件と比べるべき点 */
export function ReuseSection({ project, issues }: { project: Project; issues: Issue[] }) {
  const groups = new Map<string, { check: string; issueId: string }[]>();
  for (const issue of issues) {
    for (const rc of issue.reuseChecks) {
      const list = groups.get(rc.conditionKey) ?? [];
      list.push({ check: rc.check, issueId: issue.id });
      groups.set(rc.conditionKey, list);
    }
  }
  return (
    <section id="reuse" aria-labelledby="reuse-h" className="scroll-mt-28">
      <SectionHeading
        id="reuse-h"
        step={4}
        title="次に同種の設計をするときに"
        lead="この案件の判断は、この案件の条件でのもの。流用する前に、自分の設計の条件と比べてください。"
      />
      <div className="bg-card divide-y rounded-xl border">
        {[...groups.entries()].map(([key, checks]) => {
          const cond = project.conditions.find((c) => c.key === key);
          return (
            <div key={key} className="grid gap-3 px-5 py-4 md:grid-cols-[14rem_1fr]">
              <div>
                <p className="font-semibold">{cond?.label ?? key}</p>
                {cond && (
                  <p className="text-muted-foreground text-sm">
                    この案件では：<ConditionValue condition={cond} />
                  </p>
                )}
              </div>
              <ul className="space-y-1.5 text-sm">
                {checks.map((c, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-muted-foreground shrink-0" aria-hidden="true">
                      □
                    </span>
                    <span>
                      {c.check}
                      <span className="text-muted-foreground ml-1 font-mono text-xs">{c.issueId}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
