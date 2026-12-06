import type { Risk } from '../../domain/types';

/*
 * リスク（仕様書 7.3〜7.4、8.3）。リスク実体は1件ずつ登録し、
 * 影響先工程は impactLinks で参照する（重複登録しない）。
 */

const ref = (evidenceId: string, sectionId: string) => ({ evidenceId, sectionId });

export const risks: Risk[] = [
  {
    id: 'A-R01',
    projectId: 'PRJ-A',
    title: '抜き端部に起因する曲げ部割れ',
    phenomenon: '外形抜きで形成される抜き端部の状態が、後工程の曲げで曲げ部割れに影響する可能性',
    recognition: 'anticipated',
    rationale: '曲げ部の健全性を重点品質とし、曲げ部の近くに抜き端部が位置するため、設計段階で事前に着目した。',
    conditionIds: ['A-C-MAT', 'A-C-THK', 'A-C-QUALITY'],
    partIds: ['A-EDGE', 'A-BEND'],
    originStageIds: ['A-S02'],
    attentionStageIds: ['A-S02'],
    impactLinks: [
      {
        stageId: 'A-S03', relation: 'downstream',
        explanation: '予備曲げで抜き端部近傍の曲げ部が変形する際に、割れにつながる可能性（仮説）',
        certainty: 'hypothesis', sourceRefs: [ref('A-D01', 'risk')],
      },
      {
        stageId: 'A-S04', relation: 'downstream',
        explanation: '仕上げ曲げで曲げ部が最終角度まで変形する際に、割れにつながる可能性（仮説）',
        certainty: 'hypothesis', sourceRefs: [ref('A-D01', 'risk')],
      },
    ],
    progress: 'decision_made',
    residual: {
      state: 'not_verified',
      description: '端面状態と実際の割れの関係、試作・量産での確認は未確認。',
      sourceRefs: [ref('A-D01', 'limits')],
    },
    issueIds: ['A-I01'],
    sourceRefs: [ref('A-D01', 'risk')],
  },
  {
    id: 'A-R02',
    projectId: 'PRJ-A',
    title: '曲げ部の局所変形・形状ばらつき',
    phenomenon: '一括曲げ時に仕上げ形状がばらつく可能性',
    recognition: 'anticipated',
    rationale: '仕上げ形状を重点品質とする設計条件から事前に着目',
    conditionIds: ['A-C-MAT', 'A-C-THK', 'A-C-QUALITY'],
    partIds: ['A-BEND'],
    originStageIds: ['A-S03'],
    attentionStageIds: ['A-S03'],
    impactLinks: [
      {
        stageId: 'A-S04', relation: 'downstream',
        explanation: '中間形状が仕上げ形状に影響する可能性',
        certainty: 'hypothesis', sourceRefs: [ref('A-D03', 'risk')],
      },
    ],
    progress: 'decision_made',
    residual: {
      state: 'not_verified',
      description: '量産・ロット変動は未確認',
      sourceRefs: [ref('A-D02', 'limits')],
    },
    issueIds: ['A-I02'],
    sourceRefs: [ref('A-D03', 'risk')],
  },
  {
    id: 'A-R03',
    projectId: 'PRJ-A',
    title: '切離し後の端子姿勢変化',
    phenomenon: 'キャリアからの切離し後に端子の姿勢が変化した',
    recognition: 'observed',
    rationale: '切離し後に姿勢変化が顕在化したという記録による。発生条件・頻度の詳細は記録されていない。',
    conditionIds: ['A-C-CARRIER'],
    partIds: ['A-CARRIER'],
    originStageIds: ['A-S05'],
    attentionStageIds: ['A-S05'],
    impactLinks: [],
    progress: 'decision_made',
    residual: {
      state: 'unknown',
      description: '対策後の測定記録がなく、残留状態は不明。',
      sourceRefs: [ref('A-D04', 'limits')],
    },
    issueIds: ['A-I03'],
    sourceRefs: [ref('A-D04', 'phenomenon')],
  },
  {
    id: 'B-R01',
    projectId: 'PRJ-B',
    title: '第1曲げ後のばね部角度ずれ',
    phenomenon: '第1曲げ後にばね部の角度がずれた',
    recognition: 'observed',
    rationale: '第1曲げ後のばね部角度のずれが顕在化した記録による。スプリングバックを原因仮説として検討したが、原因は確定していない。',
    conditionIds: ['B-C-MAT', 'B-C-MATDETAIL', 'B-C-THK', 'B-C-QUALITY'],
    partIds: ['B-SPRING'],
    originStageIds: ['B-S02'],
    attentionStageIds: ['B-S02'],
    impactLinks: [
      {
        stageId: 'B-S03', relation: 'downstream',
        explanation: '第1曲げ後のばね部角度が、第2曲げ後の最終形状に影響する可能性（仮説）',
        certainty: 'hypothesis', sourceRefs: [ref('B-D01', 'phenomenon')],
      },
    ],
    progress: 'decision_made',
    residual: {
      state: 'not_verified',
      description: '長期の量産寸法ばらつきは未確認。',
      sourceRefs: [ref('B-D01', 'limits')],
    },
    issueIds: ['B-I01'],
    sourceRefs: [ref('B-D01', 'phenomenon')],
  },
  {
    id: 'B-R02',
    projectId: 'PRJ-B',
    title: '第2曲げ時の保持部変形・干渉',
    phenomenon: '第2曲げ時に保持部が変形する、または干渉が生じる可能性（干渉対象の詳細は記録なし）',
    recognition: 'anticipated',
    rationale: '保持部位置と搬送中の変形抑制を重点品質とする前提から、事前に着目した。',
    conditionIds: ['B-C-QUALITY', 'B-C-CARRIER'],
    partIds: ['B-HOLD'],
    originStageIds: ['B-S03'],
    attentionStageIds: ['B-S03'],
    impactLinks: [],
    progress: 'on_hold',
    residual: {
      state: 'not_verified',
      description: '判断保留。実際の干渉・試作は未確認。',
      sourceRefs: [ref('B-D02', 'limits')],
    },
    issueIds: ['B-I02'],
    sourceRefs: [ref('B-D02', 'risk')],
  },
];
