import { expect, test } from '@playwright/test';

test('T17 曲げ加工の分類にK01/K02/K06があり、詳細へ到達できる', async ({ page }) => {
  await page.goto('/knowledge');
  await page.getByTestId('knowledge-tree').locator('[data-category-id="bending"]').click();
  await expect(page).toHaveURL(/category=bending/);
  const panel = page.getByTestId('category-panel');
  for (const id of ['K01', 'K02', 'K06']) await expect(panel.locator(`[data-topic-id="${id}"]`)).toBeVisible();
  await expect(panel.locator('[data-topic-id]')).toHaveCount(3);
  await expect(panel.locator('[data-topic-id="K01"]')).toContainText('除荷後の弾性回復');
  await panel.locator('[data-topic-id="K02"]').getByRole('link').click();
  await expect(page.getByTestId('topic-detail')).toHaveAttribute('data-topic-id', 'K02');
  // 未整備分類は空＝知識なし、と誤認させない
  await page.goto('/knowledge?category=material');
  await expect(page.getByTestId('category-panel')).toContainText('知識が存在しないことを意味しません');
});

test('T18 K01とK03：原理・図・影響因子・指針・出典。K03は関連案件未登録でも閲覧可能', async ({ page }) => {
  await page.goto('/knowledge/topics/K01');
  const d = page.getByTestId('topic-detail');
  await expect(d.getByRole('heading', { level: 1 })).toHaveText('スプリングバック');
  await expect(d.getByRole('img').first()).toBeVisible();
  await expect(d).toContainText('原理');
  await expect(d).toContainText('影響因子');
  await expect(page.getByTestId('topic-guidelines').locator('[data-guideline-id="G01"]')).toBeVisible();
  await expect(page.getByTestId('source-list')).toContainText('K-D01');
  await expect(page.getByTestId('source-list')).toContainText('p.2');
  await page.goto('/knowledge/topics/K03');
  await expect(page.getByTestId('topic-detail')).toContainText('打抜きクリアランス');
  await expect(page.getByTestId('no-related-cases')).toContainText('登録済みの関連案件なし');
  await expect(page.getByTestId('topic-guidelines').locator('[data-guideline-id="G03"]')).toBeVisible();
});

test('T19 G06：確認観点・理由・適用範囲・限界・架空未承認、分割曲げを一律推奨しない', async ({ page }) => {
  await page.goto('/knowledge/guidelines/G06');
  const main = page.locator('main');
  await expect(main).toContainText('一括曲げと分割曲げを、要求形状、支持条件、変形配分、許容工程数から比較する');
  await expect(main).toContainText('なぜ必要か');
  await expect(main).toContainText('適用条件');
  await expect(main).toContainText('分割曲げを常に推奨しない');
  await expect(main).toContainText('架空・未承認');
  await expect(main).toContainText('推奨設計指針（参考）');
  await expect(main).not.toContainText('承認済み');
  const rec = page.getByTestId('guideline-records');
  await expect(rec.locator('[data-record-stage-id="A-S03"]')).toContainText('着目工程');
  await expect(rec.locator('[data-record-stage-id="A-S04"]')).toContainText('自工程の検討ではない');
});

test('T20 知識⇔案件の双方向リンクと、戻る操作での状態復元', async ({ page }) => {
  // K01 → B-I01 → K01
  await page.goto('/knowledge/topics/K01');
  const rel = page.getByTestId('topic-cases').locator('[data-related-issue-id="B-I01"]');
  await expect(rel).toContainText('原因仮説として参照');
  await rel.getByRole('link').first().click();
  await expect(page).toHaveURL(/\/projects\/PRJ-B\/risks\/B-R01$/);
  const rk = page.getByTestId('related-knowledge');
  await expect(rk.locator('[data-related-topic-id="K01"]')).toContainText('原因仮説として参照');
  await rk.locator('[data-related-topic-id="K01"]').getByRole('link').click();
  await expect(page.getByTestId('topic-detail')).toHaveAttribute('data-topic-id', 'K01');

  // A-I02 → K06 → G06 → A-I02、戻るで案件工程の選択とスクロールを復元
  await page.goto('/projects/PRJ-A?stage=A-S03');
  await page.getByTestId('stage-guidelines').locator('button').first().click();
  const g06 = page.locator('[data-stage-guideline-id="G06"]');
  await g06.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => window.scrollY);
  await g06.getByRole('link', { name: '一括／分割曲げの比較と後工程への影響確認' }).click();
  await expect(page.getByTestId('guideline-detail')).toHaveAttribute('data-guideline-id', 'G06');
  await page.goBack();
  await expect(page).toHaveURL(/stage=A-S03/);
  await expect(page.getByTestId('stage-focus')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(y - 50);

  await page.goto('/projects/PRJ-A/risks/A-R02');
  await page.getByTestId('related-knowledge').locator('[data-related-topic-id="K06"]').getByRole('link').click();
  await expect(page.getByTestId('topic-detail')).toHaveAttribute('data-topic-id', 'K06');
  await expect(page.getByTestId('topic-cases').locator('[data-related-issue-id="A-I02"]')).toContainText('比較・評価の事例');
  await page.getByTestId('topic-guidelines').locator('[data-guideline-id="G06"]').getByRole('link').click();
  await page.getByTestId('guideline-records').locator('[data-record-stage-id="A-S03"]').getByRole('link', { name: '曲げ部の局所変形・形状ばらつき' }).click();
  await expect(page).toHaveURL(/\/projects\/PRJ-A\/risks\/A-R02$/);
  // 戻るでナレッジ側の分類選択も復元
  await page.goto('/knowledge?category=carrier');
  await page.locator('[data-topic-id="K05"]').getByRole('link').click();
  await page.goBack();
  await expect(page).toHaveURL(/category=carrier/);
  await expect(page.getByTestId('category-panel')).toHaveAttribute('data-category', 'carrier');
});

test('T21 A-S03とA-S01：一般観点を記録と区別し、リスク件数を増やさない', async ({ page }) => {
  await page.goto('/projects/PRJ-A?stage=A-S03');
  const before = await page.getByTestId('risk-count').textContent();
  const sg = page.getByTestId('stage-guidelines');
  await sg.locator('button').first().click();
  await expect(sg.locator('[data-stage-guideline-id="G01"]')).toHaveAttribute('data-record-status', 'no_record');
  await expect(sg.locator('[data-stage-guideline-id="G01"]')).toContainText('関連する検討記録なし');
  await expect(sg.locator('[data-stage-guideline-id="G02"] [data-relation="impact_reference"]')).toBeVisible();
  await expect(sg.locator('[data-stage-guideline-id="G06"] [data-relation="attention_record"]')).toBeVisible();
  await expect(sg.locator('[data-stage-guideline-id="G05"]')).toContainText('適用可否：未確認');
  await expect(sg).toContainText('この案件のリスクではありません');
  expect(await page.getByTestId('risk-count').textContent()).toBe(before);

  await page.goto('/projects/PRJ-A?stage=A-S01');
  const focus = page.getByTestId('stage-focus');
  await expect(focus).toContainText('懸念なし');
  await focus.getByTestId('stage-guidelines').locator('button').first().click();
  await expect(focus.getByTestId('stage-guidelines').locator('[data-record-status="record_exists"]')).toHaveCount(0);
  await expect(focus.getByTestId('stage-guidelines')).toContainText('関連する検討記録なし');
});

test('T22 K01/G01から教材参照（K-D01 p.2）を開き、閉じると元の位置に戻る', async ({ page }) => {
  for (const url of ['/knowledge/topics/K01', '/knowledge/guidelines/G01']) {
    await page.goto(url);
    const btn = page.locator('[data-evidence-ref="K-D01#p2"]').first();
    await btn.scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => window.scrollY);
    await btn.click();
    const drawer = page.getByTestId('evidence-preview');
    await expect(drawer).toContainText('K-D01');
    await expect(drawer).toContainText('曲げ加工の基礎');
    await expect(drawer).toContainText('demo-1');
    await expect(drawer).toContainText('p.2');
    await expect(drawer).toContainText('教材原資料');
    await expect(drawer).toContainText('架空');
    await expect(drawer.locator('iframe')).toHaveAttribute('src', /K-D01\.html#p2$/);
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    expect(page.url()).toContain(url);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(2);
    await expect(btn).toBeFocused();
  }
});

test('T24 K01・G01・B-I01 の位置づけ（基礎説明／未承認の確認指針／個別試作評価）を区別', async ({ page }) => {
  await page.goto('/knowledge/topics/K01');
  await expect(page.locator('[data-authority="principle"]')).toContainText('原理・教材');
  await page.goto('/knowledge/guidelines/G01');
  const g = page.locator('[data-authority="recommended_guideline"]').first();
  await expect(g).toContainText('推奨設計指針（参考）');
  await expect(g).toContainText('架空・未承認');
  await page.goto('/projects/PRJ-B/risks/B-R01');
  const block = page.locator('[data-issue-id="B-I01"]');
  await expect(block).toContainText('試作');
  await expect(block).toContainText('仮説');
  await expect(page.locator('main')).not.toContainText('承認済み');
});
