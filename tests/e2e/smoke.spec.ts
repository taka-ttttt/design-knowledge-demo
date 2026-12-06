import { expect, test } from '@playwright/test';

test('初期ルートは案件一覧、3入口と架空データ表示がある', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/projects$/);
  const nav = page.getByRole('navigation', { name: '主要ナビゲーション' });
  await expect(nav.getByRole('link', { name: '設計ナレッジ' })).toBeVisible();
  await expect(nav.getByRole('link', { name: '案件ライブラリ' })).toBeVisible();
  await expect(nav.getByRole('link', { name: '横断検索' })).toBeVisible();
  await expect(page.getByText('DEMO・架空データ')).toBeVisible();
});

test('不正なURLで案内を表示する', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'ページが見つかりません' })).toBeVisible();
});
