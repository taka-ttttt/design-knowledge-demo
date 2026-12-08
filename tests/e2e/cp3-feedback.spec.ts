import { expect, test } from '@playwright/test';

test('リスク一覧：各行から詳細へ移れ、一覧の下に概要パネルは出ない', async ({ page }) => {
  await page.goto('/projects/PRJ-B?view=list&risk=B-R01');
  await expect(page.getByTestId('risk-table')).toBeVisible();
  await expect(page.getByTestId('risk-focus')).toHaveCount(0);
  await expect(page.getByTestId('stage-focus')).toHaveCount(0);
  await page.locator('[data-risk-row="B-R02"]').getByTestId('risk-detail-link').click();
  await expect(page).toHaveURL(/\/projects\/PRJ-B\/risks\/B-R02$/);
});

test('リスク詳細：簡易工程マップで着目工程と影響先が分かり、工程マップへ移れる', async ({ page }) => {
  await page.goto('/projects/PRJ-A/risks/A-R01');
  const strip = page.getByTestId('risk-process-strip');
  await expect(strip.locator('[data-strip-stage-id]')).toHaveCount(5);
  await expect(strip.locator('[data-strip-stage-id="A-S02"]')).toHaveAttribute('data-role', 'attention');
  await expect(strip.locator('[data-strip-stage-id="A-S03"]')).toHaveAttribute('data-role', 'impact');
  await expect(strip.locator('[data-strip-stage-id="A-S04"]')).toHaveAttribute('data-role', 'impact');
  await expect(strip.locator('[data-strip-stage-id="A-S01"]')).toHaveAttribute('data-role', 'other');
  await strip.locator('[data-strip-stage-id="A-S03"] a').click();
  await expect(page).toHaveURL(/\/projects\/PRJ-A\?stage=A-S03$/);
  await expect(page.getByTestId('stage-focus')).toContainText('予備曲げ');
});

test('金型の全体像：ストリップ／金型レイアウトを切り替え、工程の選択が工程マップと連動する', async ({ page }) => {
  await page.goto('/projects/PRJ-A?risk=A-R01');
  const ov = page.getByTestId('die-overview');
  await expect(ov.getByRole('img', { name: /ストリップレイアウト/ })).toBeVisible();
  await expect(ov.locator('[data-layout-stage-id="A-S02"]:visible')).toHaveAttribute('data-role', 'attention');
  await expect(ov.locator('[data-layout-stage-id="A-S04"]:visible')).toHaveAttribute('data-role', 'impact');
  await ov.getByRole('tab', { name: '金型レイアウト' }).click();
  await expect(ov.getByRole('img', { name: /金型レイアウト/ })).toBeVisible();
  await page.goto('/projects/PRJ-B');
  await page.getByTestId('die-overview').locator('[data-layout-stage-id="B-S03"]:visible').click();
  await expect(page).toHaveURL(/stage=B-S03/);
  await expect(page.locator('li[data-stage-id="B-S03"]')).toHaveAttribute('data-selected', 'true');
  await expect(page.getByTestId('die-overview').locator('[data-layout-stage-id="B-S03"]:visible')).toHaveAttribute('data-role', 'selected');
});
