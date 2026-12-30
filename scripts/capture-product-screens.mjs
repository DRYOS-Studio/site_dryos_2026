/**
 * Captura telas públicas de projetos Dryos e gera WebP em images/projetos/screens/.
 * Rode: node scripts/capture-product-screens.mjs
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'images', 'projetos', 'screens');

const TARGETS = [
  {
    id: 'eventmetrics-dashboard',
    url: 'https://eventmetrics.com.br',
    project: 'Eventmetrics',
    viewport: { width: 1440, height: 900 },
    clip: { x: 0, y: 0, width: 1440, height: 820 },
    waitMs: 4000,
  },
  {
    id: 'demarchi-catalogo',
    url: 'https://catalogo.demarchirodas.com.br/',
    project: 'DeMarchi Automotive',
    viewport: { width: 1280, height: 900 },
    waitMs: 3500,
  },
  {
    id: 'kratos-social',
    url: 'https://social.kratoshub.com.br/',
    project: 'Kratos Social Content',
    viewport: { width: 1280, height: 900 },
    waitMs: 3500,
  },
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ headless: true });

for (const t of TARGETS) {
  const page = await browser.newPage({ viewport: t.viewport });
  try {
    await page.goto(t.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(t.waitMs);
    const pngPath = path.join(OUT, `${t.id}-raw.png`);
  if (t.clip) {
      await page.screenshot({ path: pngPath, clip: t.clip });
    } else {
      await page.screenshot({ path: pngPath, fullPage: false });
    }
    console.log('ok', t.id, '->', pngPath);
  } catch (err) {
    console.error('fail', t.id, err.message);
  } finally {
    await page.close();
  }
}

await browser.close();