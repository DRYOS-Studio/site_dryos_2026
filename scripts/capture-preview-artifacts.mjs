import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = '/opt/cursor/artifacts';
const PORT = 4173;

await mkdir(OUT, { recursive: true });

const server = spawn('python3', ['-m', 'http.server', String(PORT)], {
  cwd: ROOT,
  stdio: 'ignore',
});

await new Promise((r) => setTimeout(r, 800));

const browser = await chromium.launch({ headless: true });

async function capture(pagePath, name, width) {
  const page = await browser.newPage({ viewport: { width, height: Math.round(width * 1.65) } });
  const base = pagePath.startsWith('/') ? pagePath : `/${pagePath}`;
  await page.goto(`http://127.0.0.1:${PORT}${base}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2500);
  const out = path.join(OUT, `${name}-${width}.png`);
  await page.screenshot({ path: out, fullPage: true });
  await page.close();
  return out;
}

const shots = [
  ['/', 'home-hero', '#hero-title'],
  ['/', 'home-metodo', '#metodo'],
  ['/', 'home-telas', '.product-screens'],
  ['/clinicas', 'clinicas-entregaveis', '#entregaveis-title'],
  ['/clinicas', 'clinicas-wa-demo', '[data-wa-demo]'],
];

for (const w of [1440, 390]) {
  const page = await browser.newPage({ viewport: { width: w, height: Math.round(w * 1.8) } });
  for (const [route, prefix, sel] of shots) {
    await page.goto(`http://127.0.0.1:${PORT}${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(sel === '[data-wa-demo]' ? 8000 : 2000);
    const el = await page.$(sel);
    const out = path.join(OUT, `${prefix}-${w}.png`);
    if (el) await el.screenshot({ path: out });
    else await page.screenshot({ path: out, fullPage: false });
  }
  await page.close();
}

// GIF-like short webm via playwright video for hero
const vPage = await browser.newPage({
  viewport: { width: 390, height: 700 },
  recordVideo: { dir: OUT, size: { width: 390, height: 700 } },
});
await vPage.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' });
await vPage.waitForTimeout(7000);
const vPath = await vPage.video().path();
await vPage.close();
console.log('video', vPath);

const cPage = await browser.newPage({
  viewport: { width: 390, height: 760 },
  recordVideo: { dir: OUT, size: { width: 390, height: 760 } },
});
await cPage.goto(`http://127.0.0.1:${PORT}/clinicas`, { waitUntil: 'networkidle' });
await cPage.waitForTimeout(9000);
const cPath = await cPage.video().path();
await cPage.close();
console.log('video-clinicas', cPath);

await browser.close();
server.kill('SIGTERM');