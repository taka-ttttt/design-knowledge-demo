/* 共通UI部品。状態は色だけでなく必ず記号・文言で示す（仕様書 10.1）。 */
import { assetUrl } from '../app/assetUrl';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { getEvidence } from '../data/repository';
import * as L from '../domain/labels';
import type {
  Condition,
  Coverage,
  EvidenceRef,
  EvidenceStage,
  Progress,
  Recognition,
  ResidualState,
} from '../domain/types';

type Tone = 'neutral' | 'accent' | 'caution' | 'muted' | 'outline';

export function Tag({ tone = 'neutral', symbol, children, title }: { tone?: Tone; symbol?: string; children: ReactNode; title?: string }) {
  return (
    <span className={`tag tag--${tone}`} title={title}>
      {symbol && <span className="tag__symbol" aria-hidden="true">{symbol}</span>}
      {children}
    </span>
  );
}

/** 未記録・未確認などの欠損表示（空白のままにしない） */
export function Missing({ children = '未記録' }: { children?: ReactNode }) {
  return <span className="missing">{children}</span>;
}

export function RecognitionTag({ value }: { value: Recognition }) {
  const symbol = value === 'anticipated' ? '◇' : value === 'observed' ? '◆' : '？';
  return (
    <Tag tone={value === 'observed' ? 'caution' : 'neutral'} symbol={symbol} title="認識契機">
      {L.recognitionLabel[value]}
    </Tag>
  );
}

export function ProgressTag({ value }: { value: Progress }) {
  // 「対策決定」を安全認定のような緑で表示しない
  return (
    <Tag tone="outline" title="検討進捗（対策決定＝リスク消滅ではない）">
      {L.progressLabel[value]}
    </Tag>
  );
}

export function ResidualTag({ value }: { value: ResidualState }) {
  return (
    <Tag tone={value === 'acceptable_within_conditions' ? 'neutral' : 'caution'} symbol="△" title="対策後の状態">
      残：{L.residualLabel[value]}
    </Tag>
  );
}

export function EvidenceStageTag({ value }: { value: EvidenceStage }) {
  return (
    <Tag tone="muted" title={`評価の到達点（暫定の検証段階）：${L.evidenceStageLabel[value]}`}>
      {value} {L.evidenceStageLabel[value]}
    </Tag>
  );
}

export const coverageSymbol: Record<Coverage, string> = {
  risk_recorded: '●',
  reviewed_no_concern: '○',
  not_recorded: '—',
  not_applicable: '×',
};

export function CoverageTag({ value }: { value: Coverage }) {
  return (
    <Tag tone={value === 'not_recorded' ? 'muted' : 'neutral'} symbol={coverageSymbol[value]} title="工程の記録カバレッジ">
      {L.coverageLabel[value]}
    </Tag>
  );
}

export function ConditionValue({ condition }: { condition: Condition }) {
  if (condition.value === null) return <Missing>{L.conditionStateLabel[condition.state]}</Missing>;
  const v = typeof condition.value === 'number' ? String(condition.value) : condition.value;
  return (
    <span>
      {v}
      {condition.unit ? ` ${condition.unit}` : ''}
      {condition.state === 'assumed' && <span className="cond-assumed">（仮定）</span>}
    </span>
  );
}

/**
 * 根拠資料への参照。資料ID・節を表示し、該当箇所を開く。
 * D1 時点では資料HTMLを別タブで該当節に開く（D2 で資料プレビュー S05 に置き換える）。
 */
export function EvidenceRefLink({ evRef }: { evRef: EvidenceRef }) {
  const view = getEvidence(evRef);
  if (!view) return <Missing>根拠未確認</Missing>;
  const label = view.section?.pageLabel ?? view.section?.title ?? evRef.sectionId;
  return (
    <a
      className="evref"
      href={`${assetUrl(view.evidence.contentPath)}#${evRef.sectionId}`}
      target="_blank"
      rel="noreferrer"
      title={`${view.evidence.id} ${view.evidence.title}／${view.section?.title ?? ''}（架空資料・別タブで開く）`}
    >
      <span className="evref__icon" aria-hidden="true">▤</span>
      {view.evidence.id}
      <span className="evref__section">§{label}</span>
    </a>
  );
}

export function EvidenceRefs({ refs, empty = '根拠未確認' }: { refs: EvidenceRef[]; empty?: string }) {
  if (refs.length === 0) return <Missing>{empty}</Missing>;
  return (
    <span className="evrefs">
      {refs.map((r) => (
        <EvidenceRefLink key={`${r.evidenceId}#${r.sectionId}`} evRef={r} />
      ))}
    </span>
  );
}

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumb" aria-label="パンくずリスト">
      <ol>
        {items.map((c, i) => (
          <li key={i}>{c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

export function SyntheticNote({ children }: { children?: ReactNode }) {
  return <p className="synthetic-note">{children ?? '表示している案件・資料はすべて架空のデモデータです。'}</p>;
}
