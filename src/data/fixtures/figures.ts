import type { Figure } from '../../domain/types';

/*
 * 図（すべて模式図。実寸・加工可能性を保証しない）。
 * マーカー座標は各SVGの viewBox 座標系。部位IDは案件内で一貫させる。
 */

const fig = '/demo-assets/figures/';

const stageA = (n: number, alt: string, markers: Figure['markers']): Figure => ({
  id: `FIG-A-S0${n}`, scope: 'project', projectId: 'PRJ-A', stageId: `A-S0${n}`,
  kindLabel: '工程模式図（平面・側面）', src: `${fig}A-S0${n}.svg`, alt,
  viewBox: { width: 240, height: 180 }, markers, isSchematic: true,
});

const stageB = (n: number, alt: string, markers: Figure['markers']): Figure => ({
  id: `FIG-B-S0${n}`, scope: 'project', projectId: 'PRJ-B', stageId: `B-S0${n}`,
  kindLabel: '工程模式図（平面・側面）', src: `${fig}B-S0${n}.svg`, alt,
  viewBox: { width: 240, height: 180 }, markers, isSchematic: true,
});

const knowledgeFig = (id: string, topicId: string, alt: string): Figure => ({
  id, scope: 'knowledge', topicId, kindLabel: '加工現象の模式図（教材）',
  src: `${fig}${id.replace('FIG-', '')}.svg`, alt,
  viewBox: { width: 320, height: 200 }, markers: [], isSchematic: true,
});

export const figures: Figure[] = [
  // ---- 製品模式図 ----
  {
    id: 'FIG-A-PRODUCT', scope: 'project', projectId: 'PRJ-A', kindLabel: '製品模式図',
    src: `${fig}A-PRODUCT.svg`,
    alt: '案件Aの製品模式図。平らな基部の一端から接触部がほぼ直角に立ち上がるL字状端子。基部と接触部の境に曲げ部、曲げ部近傍の側面に抜き端部がある。',
    viewBox: { width: 240, height: 160 },
    markers: [
      { id: 'M-A-PRODUCT-BEND', partId: 'A-BEND', x: 118, y: 112, label: '曲げ部' },
      { id: 'M-A-PRODUCT-EDGE', partId: 'A-EDGE', x: 100, y: 96, label: '抜き端部' },
    ],
    isSchematic: true,
  },
  {
    id: 'FIG-B-PRODUCT', scope: 'project', projectId: 'PRJ-B', kindLabel: '製品模式図',
    src: `${fig}B-PRODUCT.svg`,
    alt: '案件Bの製品模式図（側面）。基部から斜めに立ち上がる保持部と、その先で基部と平行に延びるばね部（先端）を持つ段付き端子。曲げ部は2箇所で、先端側の曲げ部2から曲げる。',
    viewBox: { width: 240, height: 160 },
    markers: [
      { id: 'M-B-PRODUCT-HOLD', partId: 'B-HOLD', x: 120, y: 95, label: '保持部' },
      { id: 'M-B-PRODUCT-SPRING', partId: 'B-SPRING', x: 190, y: 66, label: 'ばね部' },
    ],
    isSchematic: true,
  },

  // ---- 全体像：ストリップレイアウト・金型レイアウト（架空・模式） ----
  {
    id: 'FIG-A-STRIP', scope: 'project', projectId: 'PRJ-A', kindLabel: 'ストリップレイアウト（平面・側面）',
    src: `${fig}A-STRIP.svg`,
    alt: '案件Aのストリップレイアウト。片側キャリアに端子が連結部でつながり、左から右へ送られる。工程1でパイロット穴、工程2で外形抜き、工程3で接触部を中間角度まで曲げ、工程4で最終角度に曲げ、工程5で連結部を切って製品を分離する。下段は各工程の側面形状。',
    viewBox: { width: 780, height: 326 }, markers: [], isSchematic: true,
  },
  {
    id: 'FIG-A-DIE', scope: 'project', projectId: 'PRJ-A', kindLabel: '金型レイアウト（平面・断面）',
    src: `${fig}A-DIE.svg`,
    alt: '案件Aの金型レイアウト。上段は下型の平面で、四隅のガイドポスト、ストックガイドの間に工程1〜5のダイ（穴抜き、外形抜き、予備曲げ、仕上げ曲げ、切離し）が並ぶ。下段は型が閉じた状態の断面で、上から上型ホルダ、パンチプレート、ストリッパ、材料、ダイプレート、下型ホルダ。工程2以降にパイロットがある。',
    viewBox: { width: 780, height: 380 }, markers: [], isSchematic: true,
  },
  {
    id: 'FIG-B-STRIP', scope: 'project', projectId: 'PRJ-B', kindLabel: 'ストリップレイアウト（平面・側面）',
    src: `${fig}B-STRIP.svg`,
    alt: '案件Bのストリップレイアウト。片側キャリアに端子がつながり、左から右へ送られる。工程1でパイロット穴と外形を同時に抜き、工程2で先端側のばね部を曲げ、工程3で保持部を立ち上げて段付き形状にし、工程4で製品を分離する。下段は各工程の側面形状。',
    viewBox: { width: 780, height: 326 }, markers: [], isSchematic: true,
  },
  {
    id: 'FIG-B-DIE', scope: 'project', projectId: 'PRJ-B', kindLabel: '金型レイアウト（平面・断面）',
    src: `${fig}B-DIE.svg`,
    alt: '案件Bの金型レイアウト。上段は下型の平面で、ガイドポストとストックガイドの間に工程1〜4のダイ（抜き、第1曲げ、第2曲げ、切離し）が並ぶ。下段は型が閉じた状態の断面。工程2以降にパイロットがある。',
    viewBox: { width: 780, height: 380 }, markers: [], isSchematic: true,
  },
  // ---- 目標形状図（代表寸法入り・架空） ----
  {
    id: 'FIG-A-TARGET', scope: 'project', projectId: 'PRJ-A', kindLabel: '目標形状図（代表寸法・架空）',
    src: `${fig}A-TARGET.svg`,
    alt: '案件Aの目標形状。左：側面図。基部（長さ2.0 mm）の一端から接触部が90°に立ち上がり、高さ2.3 mm、曲げ内側R0.2 mm、板厚0.2 mm。右：接触部の正面図。基部幅2.5 mm、接触部幅1.5 mm。接触部の側面の抜き端部が曲げ線に接している。',
    viewBox: { width: 360, height: 220 },
    markers: [
      { id: 'M-A-TARGET-BEND', partId: 'A-BEND', x: 32, y: 184, label: '曲げ部' },
      { id: 'M-A-TARGET-EDGE', partId: 'A-EDGE', x: 212, y: 150, label: '抜き端部' },
    ],
    isSchematic: true,
  },
  {
    id: 'FIG-B-TARGET', scope: 'project', projectId: 'PRJ-B', kindLabel: '目標形状図（代表寸法・架空）',
    src: `${fig}B-TARGET.svg`,
    alt: '案件Bの目標形状（側面図）。基部（長さ3.0 mm）から保持部が45°で立ち上がり（曲げ線1）、段差1.2 mmの位置でばね部（長さ2.0 mm）が基部と平行に戻る（曲げ線2）。幅1.0 mm、板厚0.3 mm。',
    viewBox: { width: 360, height: 220 },
    markers: [
      { id: 'M-B-TARGET-HOLD', partId: 'B-HOLD', x: 166, y: 130, label: '保持部' },
      { id: 'M-B-TARGET-SPRING', partId: 'B-SPRING', x: 248, y: 142, label: 'ばね部' },
    ],
    isSchematic: true,
  },

  // ---- 案件A 工程模式図 ----
  stageA(1, 'A-S01 パイロット穴抜き：キャリアにパイロット穴が2つあけられた平らなストリップ。側面は平ら。', [
    { id: 'M-A-S01-CARRIER', partId: 'A-CARRIER', x: 80, y: 154, label: 'キャリア' },
  ]),
  stageA(2, 'A-S02 外形抜き：キャリアから連結部でつながる端子輪郭（基部と接触部）が抜かれた状態。曲げ線は破線。側面は平ら。', [
    { id: 'M-A-S02-EDGE', partId: 'A-EDGE', x: 62, y: 68, label: '抜き端部' },
    { id: 'M-A-S02-BEND', partId: 'A-BEND', x: 80, y: 86, label: '曲げ部（予定）' },
    { id: 'M-A-S02-CARRIER', partId: 'A-CARRIER', x: 80, y: 133, label: 'キャリア連結部' },
  ]),
  stageA(3, 'A-S03 予備曲げ：接触部が中間角度まで曲げられ、平面図では短く見える。側面は約45度（模式）。', [
    { id: 'M-A-S03-EDGE', partId: 'A-EDGE', x: 62, y: 72, label: '抜き端部' },
    { id: 'M-A-S03-BEND', partId: 'A-BEND', x: 80, y: 86, label: '曲げ部' },
  ]),
  stageA(4, 'A-S04 仕上げ曲げ：接触部が最終角度まで曲げられ、平面図では端面のみ見える。側面は約90度（模式）。', [
    { id: 'M-A-S04-BEND', partId: 'A-BEND', x: 80, y: 86, label: '曲げ部' },
  ]),
  stageA(5, 'A-S05 切離し：キャリア連結部で切り離され、端子がキャリアから分離した状態。', [
    { id: 'M-A-S05-CARRIER', partId: 'A-CARRIER', x: 80, y: 133, label: 'キャリア連結部（切離し位置）' },
  ]),

  // ---- 案件B 工程模式図 ----
  stageB(1, 'B-S01 パイロット穴・外形抜き：キャリアにつながる基部・保持部・ばね部（先端）の輪郭が平らな状態で抜かれている。曲げ線2本は破線で、先端側の曲げ線2から先に曲げる。', [
    { id: 'M-B-S01-HOLD', partId: 'B-HOLD', x: 80, y: 82, label: '保持部（予定）' },
    { id: 'M-B-S01-SPRING', partId: 'B-SPRING', x: 80, y: 48, label: 'ばね部（予定）' },
  ]),
  stageB(2, 'B-S02 第1曲げ：先端側の曲げ線2でばね部を曲げた状態。保持部はまだ平ら。', [
    { id: 'M-B-S02-SPRING', partId: 'B-SPRING', x: 80, y: 54, label: 'ばね部' },
  ]),
  stageB(3, 'B-S03 第2曲げ：キャリア側の曲げ線1で保持部を立ち上げ、ばね部が基部と平行な段付き形状になった状態。', [
    { id: 'M-B-S03-HOLD', partId: 'B-HOLD', x: 80, y: 89, label: '保持部' },
    { id: 'M-B-S03-SPRING', partId: 'B-SPRING', x: 80, y: 64, label: 'ばね部' },
  ]),
  stageB(4, 'B-S04 切離し：キャリア連結部で切り離され、段付き端子が分離した状態。', []),

  // ---- 案件根拠資料の図 ----
  {
    id: 'FIG-A-D01', scope: 'project', projectId: 'PRJ-A', kindLabel: '部位の位置関係の模式図（実解析画像ではない）',
    src: `${fig}A-D01.svg`,
    alt: '案件Aの抜き端部と曲げ部の位置関係。接触部の側面の抜き端部が、曲げ線の近くに位置することを示す。',
    viewBox: { width: 320, height: 200 },
    markers: [
      { id: 'M-A-D01-EDGE', partId: 'A-EDGE', x: 110, y: 92, label: '抜き端部' },
      { id: 'M-A-D01-BEND', partId: 'A-BEND', x: 160, y: 120, label: '曲げ部' },
    ],
    isSchematic: true,
  },
  {
    id: 'FIG-A-D02', scope: 'project', projectId: 'PRJ-A', kindLabel: '比較案の工程模式図（側面）',
    src: `${fig}A-D02.svg`,
    alt: '案1 一括曲げ（平板から1工程で約90度）と、案2 予備＋仕上げ曲げ（平板から約45度、次に約90度）の側面比較。',
    viewBox: { width: 320, height: 200 },
    markers: [
      { id: 'M-A-D02-BEND1', partId: 'A-BEND', x: 262, y: 78, label: '曲げ部（案1）' },
      { id: 'M-A-D02-BEND2', partId: 'A-BEND', x: 262, y: 170, label: '曲げ部（案2）' },
    ],
    isSchematic: true,
  },
  {
    id: 'FIG-A-D04', scope: 'project', projectId: 'PRJ-A', kindLabel: '概念図（平面）',
    src: `${fig}A-D04.svg`,
    alt: '平面図（ストリップ上面）。左：切離し時、キャリア連結部の切離し位置と端子の支持（概念）。右：切離し後、本来の姿勢（薄い図形）に対し端子が回転した想定（破線）。向き・量は記録なし。',
    viewBox: { width: 320, height: 200 },
    markers: [
      { id: 'M-A-D04-CARRIER', partId: 'A-CARRIER', x: 80, y: 153, label: 'キャリア連結部' },
    ],
    isSchematic: true,
  },
  {
    id: 'FIG-B-D01', scope: 'project', projectId: 'PRJ-B', kindLabel: '概念図（測定値ではない）',
    src: `${fig}B-D01.svg`,
    alt: '側面。平らな保持部の先で、曲げ線2で曲げたばね部の狙いの角度（実線）に対し、第1曲げ後の角度（破線）がずれた状態を示す概念図。',
    viewBox: { width: 320, height: 200 },
    markers: [
      { id: 'M-B-D01-SPRING', partId: 'B-SPRING', x: 180, y: 115, label: 'ばね部' },
    ],
    isSchematic: true,
  },
  {
    id: 'FIG-B-D02', scope: 'project', projectId: 'PRJ-B', kindLabel: '比較案の模式図（実解析画像ではない）',
    src: `${fig}B-D02.svg`,
    alt: '側面。左：従来支持の位置、右：支持位置変更案の位置。第2曲げ（曲げ線1）で保持部を立ち上げる際の支持位置を三角記号で示す。ばね部は第1曲げ済み。判断保留。',
    viewBox: { width: 320, height: 200 },
    markers: [
      { id: 'M-B-D02-HOLD1', partId: 'B-HOLD', x: 72, y: 130, label: '保持部（従来支持）' },
      { id: 'M-B-D02-HOLD2', partId: 'B-HOLD', x: 232, y: 130, label: '保持部（支持位置変更）' },
    ],
    isSchematic: true,
  },

  // ---- 教材図 ----
  knowledgeFig('FIG-K01', 'K01', '負荷時（実線）と除荷後（破線）の曲げ形状の対比。除荷後に角度が開く様子を示す。'),
  knowledgeFig('FIG-K02', 'K02', '曲げ部の断面。外側に引張、内側に圧縮がかかり、外側の抜き端面の位置を示す。'),
  knowledgeFig('FIG-K03', 'K03', 'パンチ・ダイ・板材の断面と、パンチとダイの間の工具間隙（クリアランス）。'),
  knowledgeFig('FIG-K04', 'K04', '抜き端面とバリ側の位置関係、および後で曲げる部位の位置。'),
  knowledgeFig('FIG-K05', 'K05', 'キャリアで保持された製品（上）と、切離し後に拘束がなくなった製品（下）の模式図。'),
  knowledgeFig('FIG-K06', 'K06', '一括曲げ（平板→最終形状）と、予備＋仕上げ曲げ（平板→中間形状→最終形状）の工程対比。'),
];
