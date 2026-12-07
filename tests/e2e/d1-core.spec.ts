import { expect, test, type Page } from '@playwright/test';

const stage = (page: Page, id: string) => page.locator(`li[data-stage-id="${id}"]`);

test('T01 案件一覧でA/Bの違いが分かる', async ({ page }) => {
  await page.goto('/projects');
  const cards = page.locator('.project-card');
  await expect(cards).toHaveCount(2);
  const a = cards.filter({ hasText: '小型接触端子' });
  const b = cards.filter({ hasText: '保持用ばね端子' });
  await expect(a.getByRole('img')).toBeVisible();
  await expect(b.getByRole('img')).toBeVisible();
  await expect(a).toContainText('りん青銅系／0.2 mm');
  await expect(b).toContainText('銅合金系／0.3 mm');
  await expect(a).toContainText('曲げ部の健全性');
  await expect(b).toContainText('搬送中の変形抑制');
});

test('T02 Aの設計前提・方針、条件の区別、全5工程の目的', async ({ page }) => {
  await page.goto('/projects/PRJ-A');
  await expect(page.getByRole('heading', { name: '設計前提・設計意図' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '設計方針' })).toBeVisible();
  await expect(page.locator('.premise .missing').first()).toBeVisible();
  for (const id of ['A-S01', 'A-S02', 'A-S03', 'A-S04', 'A-S05']) {
    await expect(stage(page, id).locator('.stage__purpose')).not.toBeEmpty();
  }
  await stage(page, 'A-S02').locator('.stage__head').click();
  await expect(page.getByRole('heading', { name: '工程固有条件' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '適用される案件共通条件（参照）' })).toBeVisible();
});

test('T03 Aのリスクマップ：3リスク・全工程・ユニーク3件', async ({ page }) => {
  await page.goto('/projects/PRJ-A');
  await expect(page.locator('.riskmap__track > li')).toHaveCount(5);
  await expect(page.locator('.riskmap__count')).toContainText('リスク 3件（ユニーク）');
  const chips = page.locator('.risk-chip');
  await expect(chips).toHaveCount(3);
  for (const id of ['A-R01', 'A-R02', 'A-R03']) {
    const chip = chips.filter({ hasText: id });
    await expect(chip).toHaveCount(1);
    await expect(chip.locator('.tag').first()).toBeVisible();
  }
});

test('T04 A-R01選択で着目工程とA-S03/A-S04への想定影響が強調される', async ({ page }) => {
  await page.goto('/projects/PRJ-A');
  await page.locator('.risk-chip', { hasText: 'A-R01' }).click();
  await expect(page).toHaveURL(/risk=A-R01/);
  await expect(page).toHaveURL(/stage=A-S02/);
  await expect(stage(page, 'A-S02')).toHaveClass(/stage--attention/);
  for (const id of ['A-S03', 'A-S04']) {
    await expect(stage(page, id)).toHaveClass(/stage--impact/);
    await expect(stage(page, id).locator('.stage__flag--impact')).toHaveText('影響先（仮説）');
  }
  await expect(stage(page, 'A-S01')).toHaveClass(/stage--dim/);
  await expect(page.locator('.riskmap__arcs .riskmap__arc')).toHaveCount(2);
  await expect(page.locator('.riskmap__count')).toContainText('リスク 3件（ユニーク）');
  await expect(page.locator('.risk-table tbody tr')).toHaveCount(1);
  // A-S02 から選んでも同じ強調になる
  await page.goto('/projects/PRJ-A?stage=A-S02');
  await page.locator('.risk-line__title', { hasText: 'A-R01' }).click();
  await expect(stage(page, 'A-S04')).toHaveClass(/stage--impact/);
});

test('T05 S01の懸念なし確認とS04の未記録を区別、フィルタ中も全工程が残り解除で戻る', async ({ page }) => {
  await page.goto('/projects/PRJ-A');
  await expect(stage(page, 'A-S01').locator('.stage__coverage')).toContainText('確認記録あり・懸念なし');
  await expect(stage(page, 'A-S04').locator('.stage__coverage')).toContainText('固有リスク未記録');
  await stage(page, 'A-S01').locator('.stage__head').click();
  await expect(page.locator('.stage-detail')).toContainText('確認記録あり・懸念なし');
  await stage(page, 'A-S04').locator('.stage__head').click();
  await expect(page.locator('.stage-detail')).toContainText('固有リスク未記録');

  await page.getByRole('radio', { name: '顕在化' }).click();
  await expect(page).toHaveURL(/filter=observed/);
  await expect(page.locator('.riskmap__track > li')).toHaveCount(5);
  await expect(page.locator('.risk-chip')).toHaveCount(1);
  await expect(page.locator('.riskmap__count')).toContainText('非表示');

  await page.getByRole('radio', { name: 'すべて' }).click();
  await page.getByRole('button', { name: '選択を解除して全体表示' }).click();
  await expect(page.locator('.risk-chip')).toHaveCount(3);
  await expect(page).toHaveURL(/\/projects\/PRJ-A$/);
});

test('ページ全体は横スクロールしない（1280px）', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/projects/PRJ-A?stage=A-S02&risk=A-R01');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(1280);
});
