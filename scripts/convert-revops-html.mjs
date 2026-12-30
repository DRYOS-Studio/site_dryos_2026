import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SRC = path.join(ROOT, 'design-2026-12');

function convert(html, page) {
  let out = html;
  out = out.replaceAll('../assets/styles.css', '/css/dryos-revops/styles.css');
  out = out.replaceAll('../assets/main.js', '/js/dryos-revops/main.js');
  out = out.replaceAll('../assets/favicon.svg', '/favicon.svg');
  out = out.replaceAll('../assets/dryos-logo.png', '/images/brand/dryos-logo.png');
  out = out.replaceAll('../assets/dryos-logo-white.png', '/images/brand/dryos-logo-white.png');

  out = out.replaceAll('../home/index.html', '/');
  out = out.replaceAll('../clinicas/index.html', '/clinicas');
  out = out.replaceAll('../operacao/index.html', '/operacao');

  if (page === 'home') {
    out = out.replaceAll('href="./index.html"', 'href="/"');
  }
  if (page === 'clinicas') {
    out = out.replaceAll('href="./index.html"', 'href="/clinicas"');
  }
  if (page === 'operacao') {
    out = out.replaceAll('href="./index.html"', 'href="/operacao"');
  }

  out = out.replaceAll('https://www.dryos.com.br/rafael', '/rafael');
  out = out.replaceAll('https://www.dryos.com.br/projetos', '/projetos');
  out = out.replaceAll('https://www.dryos.com.br/funcionarios-digitais', '/funcionarios-digitais');
  out = out.replaceAll('https://www.dryos.com.br/privacidade', '/privacidade');

  out = out.replace(/\s+data-href="[^"]*"/g, '');
  out = out.replace(/\s+data-route="[^"]*"/g, '');

  if (page === 'home') {
    out = out.replace(
      '<section class="section section-oak cta-band"',
      '<section class="section section-oak cta-band" id="diagnostico-form"',
    );
    if (!out.includes('rel="canonical"')) {
      out = out.replace(
        '<meta name="theme-color"',
        '<link rel="canonical" href="https://www.dryos.com.br/">\n  <meta name="theme-color"',
      );
    }
  }
  if (page === 'clinicas') {
    out = out.replace(
      '<meta name="theme-color"',
      '<link rel="canonical" href="https://www.dryos.com.br/clinicas">\n  <meta name="theme-color"',
    );
  }
  if (page === 'operacao') {
    out = out.replace(
      '<meta name="theme-color"',
      '<link rel="canonical" href="https://www.dryos.com.br/operacao">\n  <meta name="theme-color"',
    );
  }

  return out;
}

const targets = [
  { page: 'home', src: 'home/index.html', dest: 'index.html' },
  { page: 'clinicas', src: 'clinicas/index.html', dest: 'clinicas/index.html' },
  { page: 'operacao', src: 'operacao/index.html', dest: 'operacao/index.html' },
];

for (const { page, src, dest } of targets) {
  const input = fs.readFileSync(path.join(SRC, src), 'utf8');
  const output = convert(input, page);
  const destPath = path.join(ROOT, dest);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, output, 'utf8');
  console.log('wrote', dest);
}