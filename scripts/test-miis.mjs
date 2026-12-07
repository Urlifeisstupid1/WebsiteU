// Every plaza Mii in the Mii Studio (/mii/): it loads without errors, makes a QR code, and that QR
// code read back in (Load QR code) gives exactly the same Mii. Start the built site first
// (`pnpm build && npx wrangler dev --local --port 8787`), then `pnpm test:miis`. Slow: a few
// seconds a Mii. Needs Playwright with Chromium, as scripts/mii-outline.mjs does.
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE ?? 'http://localhost:8787';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(`${BASE}/mii/`, { waitUntil: 'load' });
  await p.waitForFunction(() => !document.querySelector('[data-mii]')?.hasAttribute('data-loading'), null, { timeout: 90000 });
  await p.click('[data-pick]');
  const names = await p.$$eval('.mii-pick-face', (bs) => bs.map((b) => b.textContent.trim()));
  console.log('Miis in the picker:', names.length);
  const results = [];
  for (let i = 0; i < names.length; i++) {
    const before = errors.length;
    if (await p.isHidden('[data-pick-panel]')) await p.click('[data-pick]');
    await p.locator('.mii-pick-face').nth(i).click();
    await p.waitForFunction(() => !document.querySelector('[data-stage]')?.hasAttribute('data-busy'), null, { timeout: 60000 }).catch(() => {});
    const code = await p.inputValue('[data-code]');
    await p.click('[data-make-qr]');
    await p.waitForSelector('[data-qr-panel]:not([hidden])', { timeout: 15000 });
    const png = await p.$eval('[data-qr]', (c) => c.toDataURL('image/png'));
    await p.click('[data-qr-close]');
    // Emptied without telling the page, so only a QR that reads fills it again.
    await p.$eval('[data-code]', (el) => (el.value = ''));
    await p.setInputFiles('[data-file]', { name: 'qr.png', mimeType: 'image/png', buffer: Buffer.from(png.split(',')[1], 'base64') });
    let back = '';
    for (let t = 0; t < 40; t++) {
      await p.waitForTimeout(250);
      back = await p.inputValue('[data-code]');
      const status = await p.textContent('[data-status]');
      if (back) break;
      if (t > 30) { back = 'NOTHING READ: ' + status; break; }
    }
    const same = back === code;
    const errs = errors.slice(before);
    results.push({ name: names[i], same, errs });
    console.log(`${same && !errs.length ? 'ok  ' : 'FAIL'} ${names[i]}${same ? '' : ' (QR read back differently: ' + back.slice(0, 40) + ')'}${errs.length ? ' errors: ' + errs.join(' | ').slice(0, 200) : ''}`);
  }
  const bad = results.filter((r) => !r.same || r.errs.length);
  console.log(`\n${results.length - bad.length}/${results.length} passed`);
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
