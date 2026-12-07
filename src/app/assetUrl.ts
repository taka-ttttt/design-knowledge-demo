/**
 * public 配下の資産パス（/demo-assets/...）を、ビルドの base に合わせたURLにする。
 * 通常ビルド（base '/'）ではそのまま、共有プレビュー用ビルド（base './'）では相対パスになる。
 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL;
  return base === '/' ? path : `${base.replace(/\/$/, '')}${path}`;
}
