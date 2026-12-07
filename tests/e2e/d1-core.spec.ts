import { expect, test, type Page } from '@playwright/test';

const stage = (page: Page, id: string) => page.locator(`li[data-stage-id="${id}"]`);
const chips = (page: Page) => page.locator('[data-risk-chip]');

test('T01 案件一覧でA/Bの違いが分かる', async ({ page }) => {
  await page.goto('/projects');
  const cards = page.locator('[data-project-id]');
  await expect(cards).toHaveCount(2);
  const a = page.locator('[data-project-id="PRJ-A"]');
  const b = page.locator('[data-project-id="PRJ-B"]');
  await expect(a.getByRole('img')).toBeVisible();
  await expect(b.getByRole('img')).toBeVisible();
  await expect(a).toContainText('りん青銅系／0.2 mm');
  await expect(b).toContainText('銅合金系／0.3 mm');
  await expect(a).toContainText('曲げ部の健全性');
  await expect(b).toContainText('搬送中の変形抑制');
});

test('T02 Aの目的・目標形状・要求仕様、条件の区別、全5工程の目的', async ({ page }) => {
  await page.goto('/projects/PRJ-A');
  const about = page.locator('#about');
  await expect(about.getByRole('heading', { name: 'この端子について' })).toBeVisible();
  await expect(about.getByRole('heading', { name: '目標形状' })).toBeVisible();
  await expect(about.locator('[data-requirement-id]')).toHaveCount(3);
  await expect(about.getByText('未記録').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: '設計方針' })).toBeVisible();
  for (const id of ['A-S01', 'A-S02', 'A-S03', 'A-S04', 'A-S05']) {
    await expect(stage(page, id).getByRole('button').first()).toHaveAccessibleName(/工程\d .+：.+/);
  }
  // 案件共通条件と工程固有条件を区別して表示
  await about.getByRole('button', { name: /すべての前提条件/ }).click();
  await expect(about.getByRole('table')).toContainText('板厚');
  await stage(page, 'A-S02').getByRole('button').first().click();
  await expect(page.getByTestId('stage-focus').getByRole('heading', { name: 'この工程の条件' })).toBeVisible();
  await expect(page.getByTestId('stage-focus')).toContainText('打抜きクリアランス');
});

test('T03 Aのリスクマップ：3リスク・全工程・ユニーク3件', async ({ page }) => {
  await page.goto('/projects/PRJ-A');
  await expect(page.locator('li[data-stage-id]')).toHaveCount(5);
  await expect(page.getByTestId('risk-count')).toContainText('記録されたリスク 3件');
  await expect(chips(page)).toHaveCount(3);
  for (const id of ['A-R01', 'A-R02', 'A-R03']) {
    await expect(page.locator(`[data-risk-chip="${id}"]`)).toHaveCount(1);
  }
  // 状態は一覧で確認できる
  await page.getByRole('tab', { name: 'リスク一覧' }).click();
  await expect(page.getByTestId('risk-table').locator('tbody tr')).toHaveCount(3);
  await expect(page.getByTestId('risk-table')).toContainText('残：未確認');
});

test('T04 A-R01選択で着目工程とA-S03/A-S04への想定影響が強調される', async ({ page }) => {
  await page.goto('/projects/PRJ-A');
  await page.locator('[data-risk-chip="A-R01"]').click();
  await expect(page).toHaveURL(/risk=A-R01/);
  await expect(page).toHaveURL(/stage=A-S02/);
  await expect(stage(page, 'A-S02')).toHaveAttribute('data-attention', 'true');
  for (const id of ['A-S03', 'A-S04']) {
    await expect(stage(page, id)).toHaveAttribute('data-impact', 'true');
    await expect(stage(page, id)).toContainText('影響先（仮説）');
  }
  await expect(stage(page, 'A-S01')).toHaveAttribute('data-dim', 'true');
  await expect(page.getByTestId('riskmap-arcs').locator('[data-arc]')).toHaveCount(2);
  await expect(page.getByTestId('risk-count')).toContainText('記録されたリスク 3件');
  const focus = page.getByTestId('risk-focus');
  await expect(focus).toContainText('抜き端部');
  await expect(focus).toContainText('仮説');
  await expect(focus).toContainText('採用：案B');
  // 工程から選んでも同じ強調になる
  await page.goto('/projects/PRJ-A?stage=A-S02');
  await page.getByTestId('stage-focus').getByRole('button', { name: /A-R01/ }).click();
  await expect(stage(page, 'A-S04')).toHaveAttribute('data-impact', 'true');
  // 要求仕様から関係するリスクへ移れる
  await page.goto('/projects/PRJ-A');
  await page.locator('[data-requirement-id="A-REQ3"]').getByRole('button', { name: /A-R01/ }).click();
  await expect(page).toHaveURL(/risk=A-R01/);
});

test('T05 S01の懸念なし確認とS04の未記録を区別、フィルタ中も全工程が残り解除で戻る', async ({ page }) => {
  await page.goto('/projects/PRJ-A');
  await expect(stage(page, 'A-S01').locator('[data-coverage]')).toContainText('確認記録あり・懸念なし');
  await expect(stage(page, 'A-S04').locator('[data-coverage]')).toContainText('固有リスク未記録');
  await stage(page, 'A-S01').getByRole('button').first().click();
  await expect(page.getByTestId('stage-focus')).toContainText('確認記録あり・懸念なし');
  await stage(page, 'A-S04').getByRole('button').first().click();
  await expect(page.getByTestId('stage-focus')).toContainText('固有リスク未記録');

  await page.getByRole('radio', { name: '顕在化' }).click();
  await expect(page).toHaveURL(/filter=observed/);
  await expect(page.locator('li[data-stage-id]')).toHaveCount(5);
  await expect(chips(page)).toHaveCount(1);
  await expect(page.getByTestId('risk-count')).toContainText('非表示');

  await page.getByRole('button', { name: '選択を解除して全体表示' }).click();
  await expect(chips(page)).toHaveCount(3);
  await expect(page).toHaveURL(/\/projects\/PRJ-A$/);
});

test('リスクと設計判断：一覧は概要のみ、詳細ページで判断・検証・残りを読める', async ({ page }) => {
  await page.goto('/projects/PRJ-A');
  const cards = page.locator('[data-risk-card]');
  await expect(cards).toHaveCount(3);
  await expect(cards.first().getByRole('img')).toBeVisible();
  // 一覧には判断の中身（比較案の詳細・検証）は出さない
  await expect(page.locator('#risks')).not.toContainText('E3 試作評価');
  await page.locator('[data-risk-card="A-R02"]').getByRole('link').click();
  await expect(page).toHaveURL(/\/projects\/PRJ-A\/risks\/A-R02$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('曲げ部の局所変形・形状ばらつき');
  const decision = page.locator('[data-issue-id="A-I02"]');
  await expect(decision).toContainText('採用');
  await expect(decision).toContainText('不採用');
  await expect(decision).toContainText('E3 試作評価');
  await expect(page.getByRole('heading', { name: '残っていること' })).toBeVisible();
  // 工程マップへ戻ると同じリスクが選択されている
  await page.getByRole('link', { name: '工程マップで見る' }).click();
  await expect(page).toHaveURL(/risk=A-R02/);
  await expect(page.locator('li[data-stage-id="A-S03"]')).toHaveAttribute('data-attention', 'true');
});

test('旧URL /issues/:id はリスク詳細へ転送し、流用時の確認事項は案件ページで読める', async ({ page }) => {
  await page.goto('/issues/B-I02');
  await expect(page).toHaveURL(/\/projects\/PRJ-B\/risks\/B-R02$/);
  await page.goto('/projects/PRJ-A');
  await expect(page.locator('#reuse')).toContainText('この案件では：0.2 mm');
});

test('ページ全体は横スクロールしない（1280px）', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/projects/PRJ-A?stage=A-S02&risk=A-R01');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(1280);
});
