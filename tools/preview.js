// Usage: node tools/preview.js <page.html> <outDir> [focusSelector]
// Renders a site in 3 contexts: desktop, phone (Safari/Chrome) and phone inside Instagram's in-app browser.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const [,, page = 'index.html', out = 'preview', focus] = process.argv;
const url = 'file://' + path.resolve(page);
fs.mkdirSync(out, { recursive: true });

const iphone = devices['iPhone 13'];
const contexts = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone: { ...iphone },
  // Instagram in-app browser: same phone, but IG's header + bottom toolbar eat ~175px, and the UA says Instagram.
  instagram: { ...iphone, viewport: { width: 390, height: 664 }, userAgent: iphone.userAgent + ' Instagram 350.0.0.0 (iPhone14,5; iOS 17_5; he_IL; he; scale=3.00; 1170x2532)' },
};

(async () => {
  const browser = await chromium.launch();
  const report = {};
  for (const [name, opts] of Object.entries(contexts)) {
    const ctx = await browser.newContext({ ...opts, timezoneId: 'Asia/Jerusalem', locale: 'he-IL' });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(url, { waitUntil: 'load' });
    await p.waitForTimeout(1500); // fonts + intro
    const vh = opts.viewport.height;
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    const shots = [];
    for (let y = 0, i = 0; y < H; y += Math.round(vh * 0.9), i++) {
      await p.evaluate(y => window.scrollTo(0, y), y);
      await p.waitForTimeout(1100);
      const f = path.join(out, `${name}-${String(i).padStart(2, '0')}.png`);
      await p.screenshot({ path: f });
      shots.push(f);
    }
    if (focus) {
      const el = await p.$(focus);
      await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1600);
      await p.evaluate(() => document.querySelector('.hdr')?.style.setProperty('visibility', 'hidden'));
      await el.screenshot({ path: path.join(out, `focus-${name}.png`) });
      await p.evaluate(() => document.querySelector('.hdr')?.style.removeProperty('visibility'));
    }
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    report[name] = { shots: shots.length, height: H, overflowX: overflow, errors };
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();
