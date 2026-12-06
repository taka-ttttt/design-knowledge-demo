import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from './Layout';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PlaceholderPage } from '../pages/PlaceholderPage';

/*
 * ルーティング（仕様書 11.4）。初期ルートは案件一覧。
 * 各画面は D1 以降で実装し、ここではルートのみ確定させる。
 */
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/projects" replace /> },
      { path: 'projects', element: <PlaceholderPage title="案件ライブラリ" screen="S01" phase="D1" /> },
      { path: 'projects/:projectId', element: <PlaceholderPage title="案件概要・工程リスクマップ" screen="S02/S03" phase="D1" /> },
      { path: 'issues/:issueId', element: <PlaceholderPage title="検討課題詳細" screen="S04/S05" phase="D2" /> },
      { path: 'knowledge', element: <PlaceholderPage title="設計ナレッジ" screen="S08" phase="D2.5" /> },
      { path: 'knowledge/topics/:topicId', element: <PlaceholderPage title="トピック詳細" screen="S09" phase="D2.5" /> },
      { path: 'knowledge/guidelines/:guidelineId', element: <PlaceholderPage title="設計指針詳細" screen="S10" phase="D2.5" /> },
      { path: 'search', element: <PlaceholderPage title="横断検索" screen="S06" phase="D3" /> },
      { path: 'compare', element: <PlaceholderPage title="条件差比較" screen="S07" phase="D3" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
