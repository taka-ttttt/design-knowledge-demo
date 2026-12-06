// T14 データ品質：参照整合性・件数・資料資産の検証
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dataset } from '../../src/data/repository';
import { validateDataset } from '../../src/domain/validation';

const publicDir = join(__dirname, '..', '..', 'public');
const assets = {
  read(path: string) {
    const p = join(publicDir, path.replace(/^\//, ''));
    return existsSync(p) ? readFileSync(p, 'utf8') : undefined;
  },
};

describe('データ整合性（T14）', () => {
  it('参照検証でエラーがない', () => {
    expect(validateDataset(dataset, assets)).toEqual([]);
  });

  it('件数：2案件・9工程・5リスク・5課題・6トピック・6指針・11資料', () => {
    expect(dataset.projects).toHaveLength(2);
    expect(dataset.stages).toHaveLength(9);
    expect(dataset.risks).toHaveLength(5);
    expect(dataset.issues).toHaveLength(5);
    expect(dataset.topics).toHaveLength(6);
    expect(dataset.guidelines).toHaveLength(6);
    expect(dataset.evidence).toHaveLength(11);
  });

  it('全5課題が案件・リスクへ接続している', () => {
    for (const i of dataset.issues) {
      expect(dataset.projects.some((p) => p.id === i.projectId)).toBe(true);
      expect(i.riskIds.length).toBeGreaterThan(0);
    }
  });

  it('量産確認（E4）の表示はデータセットに存在しない', () => {
    const stages = dataset.issues.flatMap((i) => i.evaluations.map((e) => e.evidenceStage));
    expect(stages).not.toContain('E4');
  });

  it('仕様の具体例 A-R02（8.3節）と一致する', () => {
    const r = dataset.risks.find((x) => x.id === 'A-R02')!;
    expect(r.attentionStageIds).toEqual(['A-S03']);
    expect(r.impactLinks.map((l) => [l.stageId, l.certainty])).toEqual([['A-S04', 'hypothesis']]);
    expect(r.residual.sourceRefs).toEqual([{ evidenceId: 'A-D02', sectionId: 'limits' }]);
    expect(r.sourceRefs).toEqual([{ evidenceId: 'A-D03', sectionId: 'risk' }]);
  });

  it('検証器が壊れたデータを検出する', () => {
    const broken = {
      ...dataset,
      risks: dataset.risks.map((r) => (r.id === 'A-R01' ? { ...r, issueIds: ['A-I99'] } : r)),
    };
    const errors = validateDataset(broken);
    expect(errors.some((e) => e.includes('A-I99'))).toBe(true);
  });
});
