import { describe, expect, it } from 'vitest';
import {
  getGuidelineDetail,
  getIssueDetail,
  getRelatedKnowledge,
  getRiskMap,
  getStageDetail,
  getStageGuidelines,
  getTopicDetail,
  listTopics,
} from '../../src/data/repository';

describe('リスクマップ（T03〜T05の前提）', () => {
  it('案件Aのユニークリスク件数は3', () => {
    expect(getRiskMap('PRJ-A')!.uniqueRiskCount).toBe(3);
  });

  it('A-S04は固有リスクなし・A-R01/A-R02の影響先', () => {
    const s = getRiskMap('PRJ-A')!.stages.find((x) => x.stage.id === 'A-S04')!;
    expect(s.attention).toHaveLength(0);
    expect(s.impacts.map((i) => i.risk.id).sort()).toEqual(['A-R01', 'A-R02']);
    expect(s.stage.coverage).toBe('not_recorded');
  });

  it('A-S01は懸念なし確認（根拠あり）', () => {
    const d = getStageDetail('A-S01')!;
    expect(d.stage.coverage).toBe('reviewed_no_concern');
    expect(d.stage.coverageSourceRefs.length).toBeGreaterThan(0);
  });

  it('存在しないIDは undefined', () => {
    expect(getRiskMap('PRJ-X')).toBeUndefined();
    expect(getIssueDetail('A-I99')).toBeUndefined();
  });
});

describe('工程の一般確認観点（T21の前提）', () => {
  it('A-S03：G01記録なし、G02影響先、G06着目記録', () => {
    const v = getStageGuidelines('A-S03');
    const by = Object.fromEntries(v.map((x) => [x.guideline.id, x]));
    expect(by.G01.recordStatus).toBe('no_record');
    expect(by.G02.links[0].relation).toBe('impact_reference');
    expect(by.G06.links[0].relation).toBe('attention_record');
    expect(v.every((x) => x.applicability === 'unconfirmed')).toBe(true);
    // 工程種別 bend の候補：G01, G02, G04, G05, G06
    expect(v.map((x) => x.guideline.id).sort()).toEqual(['G01', 'G02', 'G04', 'G05', 'G06']);
  });

  it('A-S01（piercing）の候補はG03・G04で、関連記録なし', () => {
    const v = getStageGuidelines('A-S01');
    expect(v.map((x) => x.guideline.id).sort()).toEqual(['G03', 'G04']);
    expect(v.every((x) => x.recordStatus === 'no_record')).toBe(true);
  });

  it('一般観点はリスク件数を増やさない', () => {
    expect(getRiskMap('PRJ-A')!.uniqueRiskCount).toBe(3);
  });
});

describe('ナレッジ（T17〜T20の前提）', () => {
  it('曲げ加工の主トピックは K01/K02/K06', () => {
    expect(listTopics('bending').map((t) => t.id).sort()).toEqual(['K01', 'K02', 'K06']);
  });

  it('K03 は関連案件未登録でも閲覧できる', () => {
    const d = getTopicDetail('K03')!;
    expect(d.relatedIssues).toHaveLength(0);
    expect(d.sources[0].evidence.id).toBe('K-D02');
    expect(d.sources[0].section?.pageLabel).toBe('p.2');
  });

  it('K01 → B-I01 → K01 の双方向', () => {
    expect(getTopicDetail('K01')!.relatedIssues.map((r) => r.issue.id)).toEqual(['B-I01']);
    expect(getRelatedKnowledge('B-I01').topics.map((t) => t.topic.id)).toEqual(['K01']);
  });

  it('A-I02 → K06 → G06 → A-I02', () => {
    const rk = getRelatedKnowledge('A-I02');
    expect(rk.topics.map((t) => t.topic.id)).toEqual(['K06']);
    expect(rk.guidelines.map((g) => g.guideline.id)).toEqual(['G06']);
    const g = getGuidelineDetail('G06')!;
    expect(g.explicitRecords.flatMap((r) => r.issues.map((i) => i.id))).toContain('A-I02');
  });

  it('G05 は明示的な記録対応として A-I03・B-I02 を持つ', () => {
    const g = getGuidelineDetail('G05')!;
    expect(g.explicitRecords.map((r) => r.stage.id).sort()).toEqual(['A-S05', 'B-S03']);
  });

  it('A-I02 の課題詳細は根拠に A-D02 と A-D03 を別資料として持つ', () => {
    const d = getIssueDetail('A-I02')!;
    const docs = new Set([
      ...d.issue.evaluations.flatMap((e) => e.sourceRefs.map((r) => r.evidenceId)),
      ...d.issue.decisions.flatMap((x) => x.sourceRefs.map((r) => r.evidenceId)),
    ]);
    expect([...docs].sort()).toEqual(['A-D02', 'A-D03']);
    expect(d.attentionStages.map((s) => s.id)).toEqual(['A-S03']);
    expect(d.impactStages.map((s) => s.id)).toEqual(['A-S04']);
  });
});
