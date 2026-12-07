import { Link } from 'react-router-dom';
import { FigureView } from '../components/FigureView';
import { ConditionValue, SyntheticNote } from '../components/ui';
import { getFigure, getRiskEvidenceStages, getRiskMap, listProjects } from '../data/repository';
import { evidenceStageLabel, recognitionLabel } from '../domain/labels';
import type { Project } from '../domain/types';

/** S01 案件一覧：製品の違いが一目で分かり、比較できるカード */
export function ProjectsPage() {
  const projects = listProjects();
  return (
    <section>
      <div className="page-header">
        <h1>案件ライブラリ</h1>
        <p className="page-lead">過去案件の設計前提・工程・リスク・判断を確認できます。案件を選んで開いてください。</p>
        <SyntheticNote />
      </div>
      <ul className="project-cards">
        {projects.map((p) => (
          <li key={p.id}>
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function cond(p: Project, key: string) {
  return p.conditions.find((c) => c.key === key);
}

function ProjectCard({ project: p }: { project: Project }) {
  const map = getRiskMap(p.id)!;
  const fig = p.figureIds.map(getFigure).find(Boolean);
  const recognitions = map.risks.reduce<Record<string, number>>((acc, r) => {
    acc[r.recognition] = (acc[r.recognition] ?? 0) + 1;
    return acc;
  }, {});
  const stagesReached = [...new Set(map.risks.flatMap((r) => getRiskEvidenceStages(r.id)))].sort();
  const material = cond(p, 'material');
  const thickness = cond(p, 'thickness');
  return (
    <article className="project-card" aria-labelledby={`pc-${p.id}`}>
      <div className="project-card__figure">{fig && <FigureView figure={fig} showCaption={false} />}</div>
      <div className="project-card__body">
        <p className="project-card__id">
          {p.id}・架空案件{p.code}
        </p>
        <h2 id={`pc-${p.id}`} className="project-card__title">
          {p.title}
        </h2>
        <p className="project-card__summary">{p.productSummary}</p>
        <dl className="kv">
          <dt>材料・板厚</dt>
          <dd>
            {material && <ConditionValue condition={material} />}／{thickness && <ConditionValue condition={thickness} />}
          </dd>
          <dt>主要加工</dt>
          <dd>
            {p.mainOperations}（{map.stages.length}工程）
          </dd>
          <dt>設計上の重点</dt>
          <dd>{p.focusQualities.join('、')}</dd>
          <dt>記録済みリスク</dt>
          <dd>
            {map.uniqueRiskCount}件（
            {Object.entries(recognitions)
              .map(([k, n]) => `${recognitionLabel[k as keyof typeof recognitionLabel]}${n}`)
              .join('・')}
            ）
          </dd>
          <dt>検証の概要</dt>
          <dd>
            {stagesReached.map((s) => `${s} ${evidenceStageLabel[s]}`).join('・')}
            <br />
            <span className="muted">{p.verificationSummary}</span>
          </dd>
        </dl>
        <Link className="button button--primary" to={`/projects/${p.id}`}>
          案件を開く
        </Link>
      </div>
    </article>
  );
}
