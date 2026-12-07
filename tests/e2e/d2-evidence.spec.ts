import { expect, test } from '@playwright/test';

test('T06 A-I02 の比較案・評価結果・採否理由・重点品質・評価の限界', async ({ page }) => {
  await page.goto('/projects/PRJ-A/risks/A-R02');
  const block = page.locator('[data-issue-id="A-I02"]');
  const alts = block.getByTestId('alternatives');
  await expect(alts.locator('thead th')).toHaveCount(3); // 項目列＋2案
  await expect(alts).toContainText('案1：一括曲げ');
  await expect(alts).toContainText('案2：予備＋仕上げ曲げ');
  await expect(alts).toContainText('採用');
  await expect(alts).toContainText('不採用');
  await expect(alts).toContainText('採否の理由');
  await expect(alts).toContainText('相対的に');
  await expect(block).toContainText('優先したこと：仕上げ形状の安定');
  await expect(block).toContainText('試作数量、具体的公差、材料ロット変動');
});

test('T07 根拠資料プレビューを開閉しても元画面の状態が保たれる', async ({ page }) => {
  await page.goto('/projects/PRJ-A/risks/A-R02');
  const urlBefore = page.url();
  for (const [ref, text] of [
    ['A-D02#results', '結果'],
    ['A-D03#decision', 'A-D03'],
  ] as const) {
    const link = page.locator(`[data-evidence-ref="${ref}"]`).first();
    await link.scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => window.scrollY);
    await link.click();
    const drawer = page.getByTestId('evidence-preview');
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText(text);
    await expect(drawer).toContainText(`#${ref.split('#')[1]}`);
    await expect(drawer).toContainText('架空');
    const frame = drawer.locator('iframe');
    await expect(frame).toHaveAttribute('src', new RegExp(`${ref.replace('#', '\\.html#')}$`));
    if (ref.startsWith('A-D02')) {
      await page.keyboard.press('Escape');
    } else {
      await drawer.getByRole('button', { name: '閉じる' }).click();
    }
    await expect(drawer).toHaveCount(0);
    expect(page.url()).toBe(urlBefore);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(2);
    await expect(link).toBeFocused();
  }
});

test('T08 A-I01/A-I02/A-I03 の検証段階が区別され、未確認も見える', async ({ page }) => {
  await page.goto('/projects/PRJ-A?view=list');
  const table = page.getByTestId('risk-table');
  const row = (id: string) => table.locator('tr', { hasText: id });
  await expect(row('A-R01')).toContainText('CAE');
  await expect(row('A-R02')).toContainText('試作');
  await expect(row('A-R03')).toContainText('設計検討');
  await expect(row('A-R01')).toContainText('未確認');
  await page.goto('/projects/PRJ-A/risks/A-R01');
  await expect(page.locator('[data-issue-id="A-I01"]')).toContainText('CAE');
  await expect(page.getByText('残っていること')).toBeVisible();
});

test('T13 A-I03 は別案が記録されていないことを示し、案を補完しない', async ({ page }) => {
  await page.goto('/projects/PRJ-A/risks/A-R03');
  const block = page.locator('[data-issue-id="A-I03"]');
  await expect(block).toContainText('比較した別案は記録されていない');
  await expect(block.getByTestId('alternatives').locator('thead th')).toHaveCount(2); // 項目列＋記録された1案のみ
  await expect(block).not.toContainText('不採用');
});

test('リスク詳細から設計前提（目標形状・要求仕様）へ戻れる', async ({ page }) => {
  await page.goto('/projects/PRJ-A/risks/A-R02');
  await page.getByTestId('premise-link').click();
  await expect(page).toHaveURL(/\/projects\/PRJ-A$/);
  await expect(page.locator('#about')).toBeInViewport();
  await expect(page.locator('[data-requirement-id="A-REQ1"]')).toBeVisible();
});
