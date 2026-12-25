import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const fill = async (page: Page, d = '17', m = 5, y = '1990', name = 'Zed <b>Q</b>') => {
  await page.locator('#day').fill(d); await page.locator('#year').fill(y);
  await page.locator('input[name=month]').nth(m - 1).check(); await page.locator('#name').fill(name);
};
test('whole journey stays local and private', async ({ page, baseURL }) => {
  const outside: string[] = [], errors: string[] = [];
  page.on('request', r => { if (!r.url().startsWith(baseURL!) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); if (/1990|Zed/.test(r.url())) errors.push(r.url()); });
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/'); const submit = page.locator('form .primary');
  await submit.click(); await expect(page.locator('#date-err')).toHaveText(/Enter the day/);
  await fill(page, '29', 2, '2023'); await submit.click(); await expect(page.locator('#date-err')).toHaveText(/does not exist/);
  await fill(page, '1', 1, '2999'); await submit.click(); await expect(page.locator('#date-err')).toHaveText(/future/);
  await fill(page); await submit.click();
  await expect(page.locator('h1')).toHaveText('Zed <b>Q</b>, your destiny has been computed.');
  await page.locator('#cutoff').fill('0'); await expect(page.locator('.verdict')).toContainText(/Zen mode|0 Hz/);
  await page.locator('input[value=gradient]').check(); const before = await page.locator('.metrics').innerText();
  await page.locator('#eta').fill('24'); await expect(page.locator('.metrics')).toContainText('Diverging'); expect(await page.locator('.metrics').innerText()).not.toBe(before);
  await page.locator('input[value=monte-carlo]').check(); await page.locator('input[name=n]').nth(2).check(); await expect(page.locator('.metrics')).toContainText('10,000');
  await page.locator('input[value=fingerprint]').check(); await expect(page.locator('.hash')).toHaveText(/^[0-9a-f]{64}$/); const hash = await page.locator('.hash').innerText();
  await page.locator('[data-lang=ar]').click(); await expect(page.locator('html')).toHaveAttribute('dir', 'rtl'); expect(await page.locator('.hash').innerText()).toBe(hash); await page.locator('[data-lang=en]').click();
  await page.locator('input[value=full]').check(); await expect(page.locator('.fullgrid article')).toHaveCount(5);
  await page.getByRole('button', { name: 'Download card' }).click();
  await expect(page.getByRole('checkbox', { name: /name/ })).not.toBeChecked();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save PNG' }).click()]);
  const png = readFileSync((await dl.path())!); expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1080]);
  await page.locator('main input[value=duo]').check(); await page.locator('.duoform .primary').click(); await expect(page.locator('#f-date-err')).toHaveText(/Enter the day/);
  await page.locator('#f-day').fill('26'); await page.locator('#f-year').fill('1991'); await page.locator('input[name=f-month]').nth(9).check(); await page.locator('.duoform .primary').click();
  await expect(page.locator('main h2').first()).toContainText('× Friend'); await expect(page.locator('.export img')).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, document.cookie, location.href])); expect(stored).not.toMatch(/1990|Zed/);
  await page.getByRole('button', { name: 'Reset' }).click(); await expect(page.locator('#day')).toHaveValue('');
  expect(outside).toEqual([]); expect(errors).toEqual([]);
});
for (const width of [360, 768, 1440]) test(`no sideways scroll at ${width}px`, async ({ page }) => {
  test.setTimeout(90000); await page.setViewportSize({ width, height: 900 });
  for (const lang of ['en', 'zh', 'hi', 'es', 'ar', 'fr', 'bn', 'pt', 'ru', 'id']) {
    await page.goto(`/${lang}/`); await expect(page.locator('html')).toHaveAttribute('lang', lang);
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(await wide()).toBeLessThanOrEqual(0);
    await fill(page, '26', 5, '1987', 'W'.repeat(80)); await page.locator('form .primary').click();
    for (const a of ['fourier', 'entropy', 'gradient', 'monte-carlo', 'fingerprint', 'full', 'duo']) { await page.locator(`main input[value=${a}]`).check(); expect(await wide(), `${lang} ${a}`).toBeLessThanOrEqual(0); }
  }
});
