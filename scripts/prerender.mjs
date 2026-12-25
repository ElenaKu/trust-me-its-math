// Writes a real HTML page per language and route, with readable text for search engines. React replaces it on load.
// SITE_URL=https://example.com (a path is allowed, e.g. https://name.github.io/project) adds canonical links, hreflang links and sitemap.xml.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const LANGS = { en: 'English', zh: '中文', hi: 'हिन्दी', es: 'Español', ar: 'العربية', fr: 'Français', bn: 'বাংলা', pt: 'Português', ru: 'Русский', id: 'Bahasa Indonesia' };
const base = readFileSync('dist/index.html', 'utf8').replace(/<meta name="claude:search"[^>]*>\n?/, ''), site = (process.env.SITE_URL ?? '').replace(/\/$/, '');
const root = site ? new URL(site).pathname.replace(/\/$/, '') : '';
// The same policy as in _headers, for hosts that ignore that file, such as GitHub Pages.
const csp = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1].replace(/; frame-ancestors [^;]*/, '');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), urls = [];
const langLinks = Object.entries(LANGS).map(([l, n]) => `<a href="${root}/${l}/">${n}</a>`).join(' ');
const alternates = r => Object.keys(LANGS).map(l => `<link rel="alternate" hreflang="${l}" href="${site}/${l}/${r}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${site}/${r ? `en/${r}` : ''}">`;
function write(path, lang, route) {
  const d = JSON.parse(readFileSync(`src/i18n/${lang}.json`, 'utf8')), u = d.ui;
  const list = Object.entries(d.algo).map(([id, a]) => `<h2>${esc(a.name)}</h2><p>${esc(a.short)} ${esc(d.math[id])}</p>`).join('');
  const [title, desc, body] = {
    '': [`Statistically Spiritual: ${u.heroSub}`, `${u.heroTitle} ${u.catalogSub} ${u.privacyLine}`, `<h1>${esc(u.heroTitle)}</h1><p>${esc(u.heroSub)}</p>${list}`],
    'algorithms/': [`${u.catalogTitle} | Statistically Spiritual`, Object.values(d.algo).map(a => a.name).join(', ') + '. ' + u.catalogSub, `<h1>${esc(u.catalogTitle)}</h1>${list}`],
    'about/': [`${u.navAbout} | Statistically Spiritual`, `${u.aboutTitle} ${d.about.p4}`, `<h1>${esc(u.aboutTitle)}</h1>${Object.values(d.about).map(v => `<p>${esc(v)}</p>`).join('')}`],
  }[route];
  const nav = `<p><a href="${root}/${lang}/">Statistically Spiritual</a> <a href="${root}/${lang}/algorithms/">${esc(u.navAlgorithms)}</a> <a href="${root}/${lang}/about/">${esc(u.navAbout)}</a></p><p>${langLinks}</p>`;
  let h = base.replace('<html lang="en">', `<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>`).replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(desc)).replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(title)).replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + esc(u.heroTitle))
    .replace('<meta charset="utf-8">', m => `${m}\n<meta http-equiv="Content-Security-Policy" content="${csp}">`)
    .replace('<div id="root"></div>', () => `<div id="root"><div class="wide">${nav}${body}</div></div>`);
  if (site) { h = h.replace('</head>', () => `<link rel="canonical" href="${site}${path}">\n<meta property="og:url" content="${site}${path}">\n${alternates(route)}\n</head>`); urls.push(site + path); }
  mkdirSync(`dist${path}`, { recursive: true }); writeFileSync(`dist${path}index.html`, h); return h;
}
const home = write('/', 'en', '');
for (const l of Object.keys(LANGS)) for (const r of ['', 'algorithms/', 'about/']) write(`/${l}/${r}`, l, r);
writeFileSync('dist/404.html', home.replace(/<link rel="(canonical|alternate)"[^>]*>\n?/g, '').replace('</head>', '<meta name="robots" content="noindex">\n</head>'));
writeFileSync('dist/.nojekyll', '');
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
rmSync('dist/sitemap.xml', { force: true });
if (site) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${u}</loc></url>`).join('')}</urlset>\n`);
