import { createBrowserRouter, createHashRouter, Navigate, type RouteObject } from 'react-router-dom';
import { Layout } from '@/app/Layout';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { IssueRedirect, RiskDetailPage } from '@/pages/RiskDetailPage';

/*
 * ルーティング（仕様書 11.4）。初期ルートは案件一覧。
 * 各画面は D1 以降で実装し、ここではルートのみ確定させる。
 */
const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/projects" replace /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'projects/:projectId', element: <ProjectDetailPage /> },
      { path: 'projects/:projectId/risks/:riskId', element: <RiskDetailPage /> },
      { path: 'issues/:issueId', element: <IssueRedirect /> },
      { path: 'knowledge', element: <PlaceholderPage title="設計ナレッジ" screen="S08" phase="D2.5" /> },
      { path: 'knowledge/topics/:topicId', element: <PlaceholderPage title="トピック詳細" screen="S09" phase="D2.5" /> },
      { path: 'knowledge/guidelines/:guidelineId', element: <PlaceholderPage title="設計指針詳細" screen="S10" phase="D2.5" /> },
      { path: 'search', element: <PlaceholderPage title="横断検索" screen="S06" phase="D3" /> },
      { path: 'compare', element: <PlaceholderPage title="条件差比較" screen="S07" phase="D3" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

/** 共有プレビュー用ビルド（VITE_ROUTER=hash）ではハッシュルーティングにする。通常はパスルーティング。 */
export const router = import.meta.env.VITE_ROUTER === 'hash' ? createHashRouter(routes) : createBrowserRouter(routes);
