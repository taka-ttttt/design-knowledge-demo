import type { DictionaryGroup } from '../../domain/types';

/*
 * 検索用の用語辞書・同義語（仕様書 9.2）。
 * 展開語は完全同義とは限らず、検索拡張として扱う。
 * 自然文からは最長一致で辞書語を抽出する（例：「曲げ割れ」は「曲げ」より優先）。
 */
export const dictionary: DictionaryGroup[] = [
  { id: 'bend-crack', label: '曲げ割れ', terms: ['曲げ割れ', '割れ', 'クラック'] },
  { id: 'springback', label: 'スプリングバック', terms: ['スプリングバック', '角度戻り', '角度ずれ', '弾性回復'] },
  { id: 'support', label: '支持', terms: ['支持', '保持', '支え'] },
  { id: 'variation', label: 'ばらつき', terms: ['ばらつき', '寸法ばらつき', '形状ばらつき', 'バラツキ'] },
  { id: 'finish-shape', label: '仕上げ形状', terms: ['仕上げ形状', '仕上げ曲げ', '最終形状'] },
  { id: 'cutoff', label: '切離し', terms: ['切離し', '切り離し', 'カットオフ', '分離'] },
  { id: 'posture', label: '姿勢', terms: ['姿勢', '姿勢変化'] },
  { id: 'clearance', label: '打抜きクリアランス', terms: ['打抜きクリアランス', '打ち抜きクリアランス', 'クリアランス', '工具間隙'] },
  { id: 'burr', label: 'バリ', terms: ['バリ', 'かえり'] },
  { id: 'edge', label: '端面', terms: ['端面', '抜き端部', '抜き端面', '端部'] },
  { id: 'stage-split', label: '工程分割', terms: ['工程分割', '分割曲げ', '予備曲げ', '一括曲げ'] },
  { id: 'interference', label: '干渉', terms: ['干渉'] },
  { id: 'deformation', label: '変形', terms: ['変形', '局所変形'] },
  { id: 'carrier', label: 'キャリア', terms: ['キャリア', '搬送'] },
  { id: 'blanking', label: '抜き', terms: ['抜き', '打抜き', '打ち抜き', '外形抜き', '穴抜き'] },
  { id: 'bend', label: '曲げ', terms: ['曲げ', '曲げ加工'] },
  { id: 'spring', label: 'ばね部', terms: ['ばね部', 'ばね'] },
  { id: 'material', label: '材料', terms: ['材料', '材質', 'りん青銅', '銅合金'] },
  { id: 'thickness', label: '板厚', terms: ['板厚'] },
];
