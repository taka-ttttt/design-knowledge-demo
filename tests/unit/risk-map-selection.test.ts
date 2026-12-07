import { describe, expect, it } from 'vitest';
import { getRiskMap } from '../../src/data/repository';
import { matchesFilter, normalizeSelection, selectRisk, selectStage, type Selection } from '../../src/features/risk-map/selection';

const map = getRiskMap('PRJ-A')!;
const base: Selection = { filter: 'all' };
const raw = (o: Partial<Record<'stage' | 'risk' | 'part' | 'filter', string>>) => ({
  stage: o.stage ?? null, risk: o.risk ?? null, part: o.part ?? null, filter: o.filter ?? null,
});

describe('選択状態のルール（11.4）', () => {
  it('工程未選択でリスクを選ぶと着目工程へ移動する', () => {
    expect(selectRisk(map, base, 'A-R01')).toMatchObject({ riskId: 'A-R01', stageId: 'A-S02' });
  });

  it('影響先工程を選択中に影響元リスクを選ぶと工程は維持する', () => {
    expect(selectRisk(map, { ...base, stageId: 'A-S04' }, 'A-R01')).toMatchObject({ riskId: 'A-R01', stageId: 'A-S04' });
  });

  it('無関係な工程を選択中にリスクを選ぶと着目工程へ移動する', () => {
    expect(selectRisk(map, { ...base, stageId: 'A-S05' }, 'A-R02')).toMatchObject({ stageId: 'A-S03' });
  });

  it('工程を変更すると無関係なリスク選択を解除する', () => {
    const s = selectStage(map, { ...base, stageId: 'A-S02', riskId: 'A-R01' }, 'A-S05');
    expect(s).toMatchObject({ stageId: 'A-S05', riskId: undefined });
  });

  it('工程を変更しても関係するリスク選択は残す', () => {
    const s = selectStage(map, { ...base, stageId: 'A-S02', riskId: 'A-R01' }, 'A-S03');
    expect(s).toMatchObject({ stageId: 'A-S03', riskId: 'A-R01' });
  });

  it('同じ工程を再選択すると解除する', () => {
    expect(selectStage(map, { ...base, stageId: 'A-S02' }, 'A-S02').stageId).toBeUndefined();
  });

  it('URLの不正IDは案内を出して無視する', () => {
    const n = normalizeSelection(map, raw({ stage: 'A-S99', risk: 'B-R01', filter: 'xyz' }));
    expect(n.stageId).toBeUndefined();
    expect(n.riskId).toBeUndefined();
    expect(n.filter).toBe('all');
    expect(n.notices).toHaveLength(3);
  });

  it('URLでリスクのみ指定されたら着目工程を補う', () => {
    expect(normalizeSelection(map, raw({ risk: 'A-R02' })).stageId).toBe('A-S03');
  });
});

describe('フィルタ', () => {
  it('事前懸念は A-R01・A-R02、顕在化は A-R03', () => {
    expect(map.risks.filter((r) => matchesFilter(r, 'anticipated')).map((r) => r.id)).toEqual(['A-R01', 'A-R02']);
    expect(map.risks.filter((r) => matchesFilter(r, 'observed')).map((r) => r.id)).toEqual(['A-R03']);
  });

  it('残留・未確認は対策決定でも未確認のリスクを含む', () => {
    expect(map.risks.filter((r) => matchesFilter(r, 'open')).map((r) => r.id)).toEqual(['A-R01', 'A-R02', 'A-R03']);
  });
});
