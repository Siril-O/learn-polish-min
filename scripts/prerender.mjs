import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

const origin = 'https://siril-o.github.io';
const base = '/learn-polish-min/';
const dist = path.resolve('dist');
const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
});
let browser;
let server;
const escape = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
try {
  const { publicRoutes, pageMetadata } = await vite.ssrLoadModule('/src/page-metadata.js');
  const { urlForRoute } = await vite.ssrLoadModule('/src/url-paths.js');
  const mime = {
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.json': 'application/json',
  };
  server = createHttpServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, 'http://localhost').pathname;
      if (!pathname.startsWith(base)) {
        res.writeHead(404).end();
        return;
      }
      const relative = decodeURIComponent(pathname.slice(base.length));
      const file = path.resolve(dist, relative);
      if (!file.startsWith(`${dist}${path.sep}`) && file !== dist) {
        res.writeHead(404).end();
        return;
      }
      if (path.extname(relative)) {
        const body = await readFile(file);
        res
          .writeHead(200, {
            'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
          })
          .end(body);
      } else res.writeHead(200, { 'Content-Type': 'text/html' }).end(template);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const local = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  const urls = [];
  for (const route of publicRoutes) {
    const pathname = urlForRoute(route, base);
    await page.goto(`${local}${pathname}`, { waitUntil: 'networkidle' });
    await page.locator('#main-content h1').first().waitFor();
    if (failures.length) throw Error(failures.join('\n'));
    const markup = await page.locator('#root').innerHTML();
    const meta = pageMetadata(route);
    const canonical = `${origin}${pathname}`;
    let html = template
      .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
      .replace(/<title>.*?<\/title>/s, `<title>${escape(meta.title)}</title>`)
      .replace(
        /(<meta\s+name="description"\s+content=")[^"]*("\s*\/?>)/s,
        `$1${escape(meta.description)}$2`,
      )
      .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${canonical}$2`)
      .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${canonical}$2`)
      .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escape(meta.title)}$2`)
      .replace(
        /(<meta property="og:description" content=")[^"]*(")/,
        `$1${escape(meta.description)}$2`,
      );
    if (!meta.indexable)
      html = html.replace('</head>', '<meta name="robots" content="noindex,follow" /></head>');
    const directory = path.join(dist, pathname.slice(base.length));
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'index.html'), html);
    if (meta.indexable) urls.push(canonical);
  }
  await writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${escape(url)}</loc></url>`).join('\n')}\n</urlset>\n`,
  );
  await writeFile(
    path.join(dist, '404.html'),
    `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Nie znaleziono strony | Polski Praktyka</title></head><body><main><h1>Nie znaleziono strony</h1><p>Sprawdź adres lub wróć do strony głównej.</p><a href="${base}">Polski Praktyka</a></main></body></html>`,
  );
  console.log(`Generated ${publicRoutes.length} static pages and ${urls.length} sitemap entries.`);
} finally {
  await browser?.close();
  if (server) await new Promise((resolve) => server.close(resolve));
  await vite.close();
}
