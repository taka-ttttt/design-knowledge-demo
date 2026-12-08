import type { ProcessLayout } from '../../domain/types';

/*
 * 金型の全体像（すべて架空・模式）。工程位置 cx は scripts/gen-figures.mjs の A_ST / B_ST と一致させる。
 */
export const layouts: ProcessLayout[] = [
  {
    projectId: 'PRJ-A', stripFigureId: 'FIG-A-STRIP', dieFigureId: 'FIG-A-DIE', pitch: 140,
    stations: [
      { stageId: 'A-S01', cx: 130 },
      { stageId: 'A-S02', cx: 270 },
      { stageId: 'A-S03', cx: 410 },
      { stageId: 'A-S04', cx: 550 },
      { stageId: 'A-S05', cx: 690 },
    ],
    notes: [
      { label: '工程数', value: '5工程（アイドル工程なし）' },
      { label: 'キャリア', value: '片側キャリア。端子は連結部でつながったまま最後まで送る' },
      { label: '位置決め', value: '工程1で抜いたパイロット穴を、工程2以降のパイロットで位置決めに使う' },
      { label: '曲げの配置', value: '曲げを予備・仕上げの2工程に分け、切離しを最後に置く' },
      { label: 'ピッチ・ストリップ幅', value: '記録なし（架空データ）' },
    ],
  },
  {
    projectId: 'PRJ-B', stripFigureId: 'FIG-B-STRIP', dieFigureId: 'FIG-B-DIE', pitch: 165,
    stations: [
      { stageId: 'B-S01', cx: 165 },
      { stageId: 'B-S02', cx: 330 },
      { stageId: 'B-S03', cx: 495 },
      { stageId: 'B-S04', cx: 660 },
    ],
    notes: [
      { label: '工程数', value: '4工程（アイドル工程なし）' },
      { label: 'キャリア', value: '片側キャリア。端子は連結部でつながったまま最後まで送る' },
      { label: '抜き', value: '工程1でパイロット穴と外形を同時に抜く' },
      { label: '曲げの順序', value: '先端側（ばね部）を先に曲げ、次にキャリア側（保持部）を立ち上げる' },
      { label: 'ピッチ・ストリップ幅', value: '記録なし（架空データ）' },
    ],
  },
];
