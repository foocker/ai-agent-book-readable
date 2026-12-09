import { test, expect } from '@playwright/test';

test('homepage, navigation and mobile layout', async ({ page, isMobile }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('理解 Agent');
  await expect(page.locator('#chapters .chapter-item')).toHaveCount(10);
  await expect(page.locator('#course .chapter-item')).toHaveCount(3);
  await page.getByRole('link', { name: '开始阅读' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('AI Agent 入门');
  await expect(page.locator('.prose figure')).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  if (isMobile) {
    await page.getByRole('button', { name: '打开全书目录' }).click();
    await page.locator('#book-menu').getByRole('link', { name: '02 上下文工程' }).click();
  } else {
    await page.locator('.book-sidebar').getByRole('link', { name: '02 上下文工程' }).click();
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('上下文工程');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('Chinese search returns real chapters and keyboard navigation works', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.getByRole('button', { name: '搜索全书', exact: true }).click();
  await page.getByRole('searchbox', { name: '搜索关键词' }).fill('上下文');
  await expect(page.locator('#search-results a').first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#search-status')).toContainText('找到');
  await page.getByRole('searchbox').press('ArrowDown');
  await expect(page.locator('#search-results a').first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('article')).toBeVisible();
  expect(errors).toEqual([]);
});

test('theme and type preferences persist', async ({ page }) => {
  await page.goto('./chapter2/');
  await page.getByRole('button', { name: /切换.*模式/ }).click();
  const theme = await page.locator('html').getAttribute('data-theme');
  await page.getByRole('button', { name: '增大正文字号' }).click();
  await expect(page.locator('[data-font-label]')).toHaveText('19');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);
  await expect(page.locator('[data-font-label]')).toHaveText('19');
  await page.getByRole('button', { name: '重置正文字号' }).click();
  await expect(page.locator('[data-font-label]')).toHaveText('18');
});

test('figure opens with working zoom, formula and code rendering', async ({ page }) => {
  await page.goto('./chapter3/');
  await expect(page.locator('.katex').first()).toBeVisible();
  await expect(page.locator('.katex-error')).toHaveCount(0);
  const figure = page.locator('.figure-open').first();
  await figure.scrollIntoViewIfNeeded();
  await figure.click();
  await expect(page.locator('#figure-dialog')).toBeVisible();
  const width = await page.locator('.figure-stage img').evaluate((image) => image.getBoundingClientRect().width);
  await page.getByRole('button', { name: '放大图片', exact: true }).click();
  expect(await page.locator('.figure-stage img').evaluate((image) => image.getBoundingClientRect().width)).toBeGreaterThan(width);
  await page.getByRole('button', { name: '关闭图片' }).click();
  await expect(page.locator('#figure-dialog')).not.toBeVisible();
  await expect(page.getByRole('button', { name: '复制代码' }).first()).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('reading position resumes from the homepage', async ({ page }) => {
  await page.goto('./chapter2/');
  await page.locator('.prose h2').nth(2).scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('readable-positions-v1') || '{}').chapter2?.scroll || 0)).toBeGreaterThan(300);
  const scroll = await page.evaluate(() => scrollY);
  await page.locator('.brand').click();
  await expect(page.locator('#continue-reading')).toBeVisible();
  await expect(page.locator('[data-continue-title]')).toHaveText('上下文工程');
  await page.locator('#continue-reading').click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(scroll * .8);
});
