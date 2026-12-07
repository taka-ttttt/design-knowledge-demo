import { createBrowserRouter, createHashRouter, Navigate, type RouteObject } from 'react-router-dom';
import { Layout } from '@/app/Layout';
import { GuidelinePage } from '@/pages/GuidelinePage';
import { KnowledgePage } from '@/pages/KnowledgePage';
import { TopicPage } from '@/pages/TopicPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { IssueRedirect, RiskDetailPage } from '@/pages/RiskDetailPage';

/*
 * ルーティング（仕様書 11.4）。初期ルートは案件一覧。
 * 検索（S06）・比較（S07）は D3 で実装する。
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
      { path: 'knowledge', element: <KnowledgePage /> },
      { path: 'knowledge/topics/:topicId', element: <TopicPage /> },
      { path: 'knowledge/guidelines/:guidelineId', element: <GuidelinePage /> },
      { path: 'search', element: <PlaceholderPage title="横断検索" screen="S06" phase="D3" /> },
      { path: 'compare', element: <PlaceholderPage title="条件差比較" screen="S07" phase="D3" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

/** 共有プレビュー用ビルド（VITE_ROUTER=hash）ではハッシュルーティングにする。通常はパスルーティング。 */
export const router = import.meta.env.VITE_ROUTER === 'hash' ? createHashRouter(routes) : createBrowserRouter(routes);
