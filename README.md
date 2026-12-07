# 設計ノウハウ活用 Webアプリ（デモ）

順送プレス金型の工程設計・金型構造検討を題材にした、**閲覧中心のデモ**です。
基礎・体系知識、実践的な設計指針、個別案件の検討履歴を結びつけ、過去設計の前提・工程・リスク・判断理由・検証範囲を理解できるかを検証します。

> **すべて架空データです。** 案件・資料・教材・設計指針は説明用に作成したものであり、実在の設計・実測・実解析・社内基準ではありません。AI は使用していません。

## 必要環境

- Node.js 22 以上（npm 10 以上）
- ブラウザテストを実行する場合：Playwright 1.63 の Chromium（`npx playwright install chromium`）

## セットアップと起動

```bash
npm ci
npm run dev        # 開発サーバー http://localhost:5173
```

ビルド成果物での起動：

```bash
npm run build
npm run preview    # http://localhost:4173
```

アプリの実行時に外部ネットワーク・DB・APIキーは不要です（依存パッケージの初回導入時のみネットワークを使用します）。

## テスト

```bash
npm test           # 単体テスト（データ整合性・データ層）
npm run test:e2e   # ブラウザテスト（ビルド→preview を自動起動）
npm run typecheck  # 型チェック
```

## デモデータの生成・確認

| コマンド | 内容 |
|---|---|
| `npm run gen:assets` | 模式図SVG（`public/demo-assets/figures/`）と資料HTML（`public/demo-assets/evidence/`）を再生成 |
| `npm run review:data` | データ確認用の1ファイルHTML（`docs/review/cp1-data-review.html`）を出力 |

## ディレクトリ

```text
src/
  app/          ルーティング・共通レイアウト
  pages/        画面
  domain/       型定義（types.ts）・表示ラベル・データ検証（validation.ts）
  data/
    fixtures/   架空データ（案件・リスク・課題・資料・図・知識・辞書）
    repository.ts  型付きデータアクセス層（画面はここだけを参照）
  styles/       デザイントークン・共通スタイル
public/demo-assets/
  figures/      模式図SVG（生成物）
  evidence/     根拠資料・模擬教材HTML（生成物）
scripts/        図・資料の生成、データ確認資料の出力
tests/
  unit/         Vitest
  e2e/          Playwright
docs/           開発記録・確認資料
```

## 架空データの扱い

- 仕様書に記載のない値・理由・評価結果は補わず、`null` と状態（未記録・未確認）で保持します。
- 空の関連は「記録がない」ことを意味し、「安全」「確認済み」を意味しません。
- 教材・設計指針はすべて「架空・未承認」です。正式基準として扱いません。
- 公開・配布する場合は、架空データのみであることを再確認してください。

## 開発状況

フェーズごとの進捗と仕様からの変更点は [`docs/development-log.md`](docs/development-log.md) を参照してください。

## クラウドでの確認用ビルド

`npm run build:share` で `dist-share/` にハッシュルーティング・相対パスのビルドを出力する（Claudeのアーティファクトなど、サブパス配下の静的ホスティングで開くため）。
