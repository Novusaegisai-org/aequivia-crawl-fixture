// Generates a static site of 500+ pages for crawling at scale (Aequivia Phase 2 N0a-4).
// Six page structures, as real sites have: home, listing, product, article, docs, form.
// Deterministic: the same command always produces the same site. Some pages carry
// deliberate accessibility barriers, so a crawl has real findings, not an empty report.
//   node generate.mjs [baseUrl]   -> writes ./site
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const BASE = (process.argv[2] ?? 'https://novusaegisai-org.github.io/aequivia-crawl-fixture').replace(/\/$/, '');
const OUT = 'site';
const PREFIX = new URL(BASE).pathname.replace(/\/$/, ''); // GitHub Pages serves under /repo-name
const WORDS = 'access barrier keyboard focus contrast label heading landmark form button image caption table journey checkout search account order delivery review policy guide release'.split(' ');
let seed = 7;
const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = arr => arr[Math.floor(rand() * arr.length)];
const sentence = n => { const w = Array.from({ length: n }, () => pick(WORDS)); w[0] = w[0][0].toUpperCase() + w[0].slice(1); return `${w.join(' ')}.`; };
const para = () => Array.from({ length: 3 + Math.floor(rand() * 4) }, () => sentence(8 + Math.floor(rand() * 10))).join(' ');
const href = p => `${PREFIX}${p}`;
const pages = [];

const shell = (title, main, { active = '' } = {}) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Fixture Co</title>
<style>
 body{font-family:system-ui,sans-serif;margin:0;color:#1a1a1a} header,footer{background:#f2f4f7;padding:1rem}
 nav a{margin-right:1rem} main{padding:1rem;max-width:60rem} .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem}
 .card{border:1px solid #ccc;padding:.5rem} .badge{color:#aaa;background:#fff} .side{float:left;width:12rem} .doc{margin-left:13rem}
 a.cta{display:inline-block;padding:.25rem .5rem;background:#245;color:#fff}
</style></head>
<body><a class="skip" href="#main">Skip to content</a>
<header><nav aria-label="Main"><a href="${href('/')}">Home</a><a href="${href('/products/')}"${active === 'products' ? ' aria-current="page"' : ''}>Products</a><a href="${href('/blog/')}">Blog</a><a href="${href('/docs/')}">Docs</a><a href="${href('/contact/')}">Contact</a></nav></header>
<main id="main">${main}</main>
<footer><p>Fixture Co is a test site for crawling at scale. <a href="${href('/sitemap.xml')}">Sitemap</a></p></footer>
</body></html>`;

function page(path, title, main, opts) { pages.push(path); const dir = join(OUT, path); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'index.html'), shell(title, main, opts)); }

rmSync(OUT, { recursive: true, force: true });

// Products: 200 product pages, 10 listing pages of 20.
const products = Array.from({ length: 200 }, (_, i) => ({ slug: `product-${String(i + 1).padStart(3, '0')}`, name: `${pick(WORDS)} ${pick(WORDS)} ${i + 1}` }));
for (let l = 0; l < 10; l++) {
  const slice = products.slice(l * 20, l * 20 + 20);
  const cards = slice.map((p, i) => `<div class="card"><img src="${href('/img.svg')}" width="80" height="80"${(l * 20 + i) % 7 === 0 ? '' : ` alt="${p.name}"`}><h2><a href="${href(`/products/${p.slug}/`)}">${p.name}</a></h2><span class="badge">Sale</span></div>`).join('');
  const pager = Array.from({ length: 10 }, (_, k) => `<a href="${href(k === 0 ? '/products/' : `/products/page-${k + 1}/`)}"${k === l ? ' aria-current="page"' : ''}>${k + 1}</a>`).join(' ');
  page(l === 0 ? '/products/' : `/products/page-${l + 1}/`, `Products, page ${l + 1}`, `<h1>Products</h1><div class="grid">${cards}</div><nav aria-label="Pages">${pager}</nav>`, { active: 'products' });
}
for (const [i, p] of products.entries()) {
  const unlabelled = i % 9 === 0;
  page(`/products/${p.slug}/`, p.name, `<h1>${p.name}</h1><img src="${href('/img.svg')}" width="240" height="240" alt="${p.name}">
<p>${para()}</p><form action="#"><label for="qty">Quantity</label> <input id="qty" type="number" value="1"> ${unlabelled ? '<input type="text" placeholder="Gift message">' : '<label for="gift">Gift message</label> <input id="gift" type="text">'}
<button type="submit">Add to basket</button></form><h2>Details</h2><table><tr><th scope="row">Weight</th><td>${1 + (i % 5)} kg</td></tr><tr><th scope="row">Colour</th><td>${pick(['red', 'blue', 'green'])}</td></tr></table>
<p><a href="${href('/products/')}">Back to products</a></p>`, { active: 'products' });
}

// Blog: 200 articles and a listing.
const posts = Array.from({ length: 200 }, (_, i) => ({ slug: `post-${String(i + 1).padStart(3, '0')}`, title: sentence(5).replace('.', '') }));
page('/blog/', 'Blog', `<h1>Blog</h1><ul>${posts.map(p => `<li><a href="${href(`/blog/${p.slug}/`)}">${p.title}</a></li>`).join('')}</ul>`);
for (const [i, p] of posts.entries()) {
  const skip = i % 6 === 0;
  page(`/blog/${p.slug}/`, p.title, `<article><h1>${p.title}</h1><p><time datetime="2026-11-${String((i % 28) + 1).padStart(2, '0')}">${(i % 28) + 1} November 2026</time></p>
${skip ? '<h4>In brief</h4>' : '<h2>In brief</h2>'}<p>${para()}</p><h2>More</h2><p>${para()}</p><p>${para()}</p>
<p>Read the <a href="${href(`/blog/${posts[(i + 1) % posts.length].slug}/`)}">${i % 5 === 0 ? 'click here' : 'next article'}</a>.</p></article>`);
}

// Docs: 8 sections of 10 pages, with a sidebar.
const sections = ['start', 'install', 'configure', 'scans', 'journeys', 'reports', 'api', 'faq'];
const docs = sections.flatMap(s => Array.from({ length: 10 }, (_, i) => ({ section: s, slug: `${s}-${i + 1}` })));
const sidebar = cur => `<nav class="side" aria-label="Docs">${sections.map(s => `<h2>${s}</h2><ul>${docs.filter(d => d.section === s).map(d => `<li><a href="${href(`/docs/${d.section}/${d.slug}/`)}"${d.slug === cur ? ' aria-current="page"' : ''}>${d.slug}</a></li>`).join('')}</ul>`).join('')}</nav>`;
page('/docs/', 'Docs', `<h1>Docs</h1>${sidebar('')}<div class="doc"><p>${para()}</p></div>`);
for (const d of docs) page(`/docs/${d.section}/${d.slug}/`, d.slug, `${sidebar(d.slug)}<div class="doc"><h1>${d.slug}</h1><p>${para()}</p><pre><code>npx example --flag</code></pre><p>${para()}</p></div>`);

// Forms: contact, signup and 10 support forms.
const form = (title, fields) => `<h1>${title}</h1><form action="#">${fields.map(([id, label, type, labelled]) => labelled ? `<p><label for="${id}">${label}</label> <input id="${id}" type="${type}"></p>` : `<p>${label} <input id="${id}" type="${type}"></p>`).join('')}<p><button type="submit">Send</button></p></form>`;
page('/contact/', 'Contact', form('Contact us', [['name', 'Name', 'text', true], ['email', 'Email', 'email', true], ['msg', 'Message', 'text', true]]));
page('/signup/', 'Sign up', form('Sign up', [['su-email', 'Email', 'email', true], ['su-pass', 'Password', 'password', true], ['su-code', 'Promo code', 'text', false]]));
for (let i = 1; i <= 10; i++) page(`/support/form-${i}/`, `Support form ${i}`, form(`Support request ${i}`, [['s-name', 'Name', 'text', true], ['s-order', 'Order number', 'text', i % 3 !== 0], ['s-detail', 'What happened', 'text', true]]));

// Home, and the shared files.
page('/', 'Home', `<h1>Fixture Co</h1><p>${para()}</p><p><a class="cta" href="${href('/products/')}">Shop products</a> <a href="${href('/blog/')}">Read the blog</a> <a href="${href('/docs/')}">Docs</a> <a href="${href('/signup/')}">Sign up</a></p>`);
writeFileSync(join(OUT, 'img.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#bcd"/></svg>');
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${BASE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, '.nojekyll'), '');
console.log(`${pages.length} pages written to ${OUT}/ for ${BASE}`);
