const fs = require('fs'), path = require('path');
const ROOT = process.argv[2];
const BASE = process.argv[3] || '/blog/'; // URL path the folder is served at (/blog/ or /de/blog/)
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(ROOT);
let problems = 0;
const bad = (f, m) => { problems++; console.log('PROBLEM', path.relative(ROOT, f), '-', m); };
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8');
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) bad(f, h1 + ' h1 tags');
  if (/showArticle/.test(h)) bad(f, 'showArticle left');
  if (/class="hidden py-sp-xl"/.test(h)) bad(f, 'hidden article');
  const blocks = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!blocks.length) bad(f, 'no JSON-LD');
  for (const b of blocks) { try { const j = JSON.parse(b[1]); const types = (j['@graph'] || [j]).map(x => x['@type']); console.log(path.relative(ROOT, f).padEnd(50), types.join(',')); } catch (e) { bad(f, 'JSON-LD parse ' + e.message); } }
  const unesc = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const title = unesc((h.match(/<title>(.*?)<\/title>/) || [])[1] || '');
  const desc = unesc((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  if (title.length > 70) bad(f, 'title ' + title.length + ' chars');
  if (desc.length < 110 || desc.length > 165) bad(f, 'description ' + desc.length + ' chars');
  // Resolve every relative href/src as the live site would: ROOT is served at /blog/.
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  const pageUrl = 'https://site.test' + BASE + rel.replace(/index\.html$/, '');
  const SITE_PATHS = [/^\/$/, /^\/index\.html$/, /^\/precious-metals\/$/, /^\/trade-finance\/$/, /^\/real-estate\/$/, /^\/admin\/$/, /^\/assets\//,
    /^\/de\/$/, /^\/de\/precious-metals\/$/, /^\/de\/trade-finance\/$/, /^\/de\/real-estate\/$/, /^\/(de\/)?blog\//];
  for (const m of h.matchAll(/(?:href|src)="([^"]+)"|url\('([^']+)'\)/g)) {
    const raw = m[1] || m[2];
    if (/^(https?:|mailto:|tel:|#|data:)/.test(raw)) continue;
    const u = new URL(raw, pageUrl);
    if (u.pathname.startsWith(BASE)) {
      const local = path.join(ROOT, decodeURIComponent(u.pathname.slice(BASE.length)));
      const file = u.pathname.endsWith('/') ? path.join(local, 'index.html') : local;
      if (!fs.existsSync(file)) bad(f, 'broken blog link ' + raw + ' -> ' + u.pathname);
    } else if (!SITE_PATHS.some(r => r.test(u.pathname))) {
      bad(f, 'link outside known site paths ' + raw + ' -> ' + u.pathname);
    }
  }
  // tag balance for common containers
  for (const t of ['div', 'section', 'article', 'nav', 'ul', 'ol', 'table', 'main', 'a', 'p']) {
    const o = (h.match(new RegExp('<' + t + '[\\s>]', 'g')) || []).length, c = (h.match(new RegExp('</' + t + '>', 'g')) || []).length;
    if (o !== c) bad(f, `<${t}> open ${o} close ${c}`);
  }
}
console.log(files.length, 'files checked,', problems, 'problems');
