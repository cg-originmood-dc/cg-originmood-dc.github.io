// 先建置並啟動預覽，再執行 node tests/leveling-rwd.browser.mjs。
// 可透過 PREVIEW_URL 指定預覽站，PLAYWRIGHT_MODULE 指定 Playwright 模組 URL。
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '../.cache/playwright-runtime/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const width of [320, 375, 430, 768, 900, 960, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${process.env.PREVIEW_URL || 'http://127.0.0.1:4323'}/推薦練功攻略/`);
    await page.locator('.lv__exp-tier').first().waitFor();
    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      narrowDetails: [...document.querySelectorAll('.lv__detail')].filter(el => el.getBoundingClientRect().width < 150).length,
      outside: [...document.querySelectorAll('.lv *')].filter(el => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1);
      }).map(el => el.className),
      smallButtons: [...document.querySelectorAll('.lv__routes button, .lv__zones button')].filter(el => !el.hidden && el.getBoundingClientRect().height < 44).length,
    }));
    assert.equal(layout.overflow, false, `${width}: 頁面橫向溢出`);
    assert.equal(layout.narrowDetails, 0, `${width}: 怪物資訊太窄`);
    assert.deepEqual(layout.outside, [], `${width}: 內容超出螢幕`);
    assert.equal(layout.smallButtons, 0, `${width}: 觸控按鈕不足 44px`);
    const countRows = () => page.locator('.lv__row:not([hidden])').count();
    const total = await countRows();
    await page.locator('[data-route="限時活動路線"]').click();
    assert(await countRows() > 0);
    assert(await countRows() < total);
    assert.equal(await page.locator('[data-route="限時活動路線"]').getAttribute('aria-pressed'), 'true');
    await page.locator('.lv__zones [data-zone="高手區"]').click();
    assert(await countRows() > 0);
    assert(await page.locator('.lv__row:not([hidden])').evaluateAll(els => els.every(el => el.dataset.rowZone === '高手區')));
    await page.locator('[data-route=""]').click();
    await page.locator('.lv__zones [data-zone=""]').click();
    assert.equal(await countRows(), total);
    await page.locator('[data-exp-slider]').evaluate(el => { el.value = '110'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    assert.equal(await page.locator('[data-exp-level]').textContent(), 'Lv.110');
    assert.equal(await page.locator('.lv__exp-tier').count(), 5);
    if ([375, 1024, 1440].includes(width)) {
      await page.locator('.lv__section').first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: `.cache/leveling-after-${width}.png` });
      await page.locator('#level-exp').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `.cache/leveling-exp-${width}.png` });
    }
    console.log(`${width}px: 排版、篩選、經驗滑桿通過`);
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
