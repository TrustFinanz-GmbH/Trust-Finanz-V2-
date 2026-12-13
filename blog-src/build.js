// TrustFinanz blog builder — one folder per article.
//
//   node blog-src/build.js            build into ../blog next to blog-src
//   node blog-src/build.js <outDir>   build somewhere else
//   add --prune to delete output folders whose article folder was removed (used by GitHub Actions)
//
// Every folder in blog-src/articles/ (except ones starting with "_") becomes
// https://www.trustfinanz.ch/blog/<folder-name>/ . Each folder holds:
//   article.json  - title, SEO fields, card text, takeaways, sources, CTA ...
//   body.html     - the article body (no h1, no takeaways/contact: the build adds those)
// See blog-src/README.md and blog-src/articles/_template/.
//
// Topic tabs and prev/next links on article pages come from the generated blog/nav.js,
// so adding an article only changes: the new folder, index.html, nav.js, sitemap-blog.xml.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SRC = __dirname;
const ARGS = process.argv.slice(2);
const PRUNE = ARGS.includes('--prune');
// --lang=de builds the German blog at /de/blog/ from article.de.json + body.de.html.
// The English build runs the German build automatically at the end (unless --no-de).
const LANG = ARGS.includes('--lang=de') ? 'de' : 'en';
const DE = LANG === 'de';
const OUT = path.resolve(ARGS.find(a => !a.startsWith('--')) || (DE ? path.join(SRC, '..', 'de', 'blog') : path.join(SRC, '..', 'blog')));
const SITE = 'https://www.trustfinanz.ch';
const BLOG_EN = SITE + '/blog/';
const BLOG_DE = SITE + '/de/blog/';
const BLOG = DE ? BLOG_DE : BLOG_EN;
const HOME = DE ? SITE + '/de/' : SITE + '/';
const SITE_PREFIX = DE ? '/de/' : '/'; // root-absolute links to the site pages in this language
const OG_IMAGE = SITE + '/assets/images/Logo-Top.jpg';
const DIVISIONS = ['Trust Gold', 'Trust Trade Finance', 'Trust Real Estate', 'General Inquiry']; // options of the contact form on the home page

// Author shown on every article (byline, author box, structured data). Change once here.
const AUTHOR = "Admin’s Desk";

// Interface text in each language. Article text lives in the article folders.
const I18N = {
  en: {
    htmlLang: 'en', inLanguage: 'en', ogLocale: 'en_GB', country: 'Switzerland',
    blogName: 'TrustFinanz Market Insights & Institutional Research',
    indexTitle: 'Gold, SBLC, Bank Guarantee & MTN Insights | TrustFinanz Zug',
    indexDesc: 'Guides on LBMA Good Delivery gold bars, OTC bullion, SBLC MT760, bank guarantees, MTNs, Euroclear settlement and real estate finance, from Zug, Switzerland.',
    indexBlogDesc: 'Institutional briefings from TrustFinanz GmbH in Zug, Switzerland on physical gold, LBMA Good Delivery bars, OTC bullion, SBLC MT760, bank guarantees, performance bonds, MTNs and real estate capital, including guides for Australian businesses.',
    allArticles: 'All Articles', published: 'Published', backToAll: '&larr; Back to all insights',
    speakTo: 'Speak to', mobile: 'Mobile', hq: 'Swiss Corporate Headquarters', channels: 'Direct Contact Channels',
    telLabel: 'Telephone:', mobileLabel: 'Mobile:', emailLabel: 'Email:', socialLabel: 'Social:',
    sources: 'Sources', takeaways: 'Key Takeaways', related: 'Related reading:', readArticle: 'Read Article &rarr;', readArticleAria: 'Read article: ',
    prev: 'Prev: ', next: 'Next: ', topicsAria: 'Article topics', moreAria: 'More insights', listAria: 'All insights',
    home: 'Home', insights: 'Insights', langSwitchAria: 'Language',
    toc: 'In this article', updated: 'Updated', dateLocale: 'en-GB',
    midCtaHeading: 'Discuss your transaction with TrustFinanz',
    midCtaText: 'Tell us the instrument, amount, counterparty and timeline. A TrustFinanz specialist in Zug will discuss a workable structure and the next steps with you.',
    midCtaCall: 'Call', midCtaEmail: 'Email us', midCtaForm: 'Send an enquiry',
    byline: 'By ' + AUTHOR + ', TrustFinanz GmbH, Zug', aboutAuthor: 'About the author',
    authorBio: AUTHOR + ' is the editorial desk of TrustFinanz GmbH in Zug, Switzerland, a structuring intermediary for standby letters of credit, bank guarantees, bonds and MTNs, physical gold and real estate capital. Articles are written for corporate treasurers, CFOs and project sponsors, and every figure links to its source.'
  },
  de: {
    htmlLang: 'de-CH', inLanguage: 'de-CH', ogLocale: 'de_CH', country: 'Schweiz',
    blogName: 'TrustFinanz Insights & Analysen',
    indexTitle: 'SBLC, Bankgarantien, MTN & Gold: Insights | TrustFinanz Zug',
    indexDesc: 'Fachbeiträge zu Standby Letters of Credit (SBLC MT760), Bankgarantien, MTN, LBMA-Goldbarren, Euroclear-Abwicklung und Immobilienfinanzierung aus Zug.',
    indexBlogDesc: 'Fachbeiträge der TrustFinanz GmbH in Zug, Schweiz, zu Standby Letters of Credit (SBLC MT760), Bankgarantien, Erfüllungsgarantien, Medium Term Notes, physischem Gold, LBMA-Good-Delivery-Barren und Immobilienkapital, inklusive Leitfäden für australische Unternehmen.',
    allArticles: 'Alle Artikel', published: 'Veröffentlicht', backToAll: '&larr; Zurück zu allen Insights',
    speakTo: 'Sprechen Sie mit', mobile: 'Mobil', hq: 'Hauptsitz in der Schweiz', channels: 'Direkte Kontaktwege',
    telLabel: 'Telefon:', mobileLabel: 'Mobil:', emailLabel: 'E-Mail:', socialLabel: 'Social Media:',
    sources: 'Quellen', takeaways: 'Das Wichtigste in Kürze', related: 'Weiterführende Artikel:', readArticle: 'Artikel lesen &rarr;', readArticleAria: 'Artikel lesen: ',
    prev: 'Zurück: ', next: 'Weiter: ', topicsAria: 'Artikelthemen', moreAria: 'Weitere Insights', listAria: 'Alle Insights',
    home: 'Startseite', insights: 'Insights', langSwitchAria: 'Sprache',
    toc: 'In diesem Artikel', updated: 'Aktualisiert', dateLocale: 'de-CH',
    midCtaHeading: 'Besprechen Sie Ihre Transaktion mit TrustFinanz',
    midCtaText: 'Nennen Sie uns Instrument, Betrag, Gegenpartei und Zeitplan. Eine Fachperson von TrustFinanz in Zug bespricht mit Ihnen eine umsetzbare Struktur und die nächsten Schritte.',
    midCtaCall: 'Anrufen', midCtaEmail: 'E-Mail senden', midCtaForm: 'Anfrage senden',
    byline: 'Von ' + AUTHOR + ', TrustFinanz GmbH, Zug', aboutAuthor: 'Über den Autor',
    authorBio: AUTHOR + ' ist die Redaktion der TrustFinanz GmbH in Zug, Schweiz, einer Strukturierungsintermediärin für Standby Letters of Credit, Bankgarantien, Anleihen und MTN, physisches Gold und Immobilienkapital. Die Beiträge richten sich an Treasurer, CFOs und Projektträger; jede Zahl ist mit ihrer Quelle verlinkt.'
  }
};
const L = I18N[LANG];
const BLOG_NAME = L.blogName;

// Contact details used everywhere (header strip, contact block, JSON-LD). Change once here.
const CONTACT = {
  company: 'TrustFinanz GmbH',
  street: 'Chamerstrasse 176', postcode: '6300', city: 'Zug', country: L.country, countryCode: 'CH',
  phone: '+41 41 508 31 82', mobile: '+41 79 644 09 82', email: 'info@trustfinanz.ch',
  instagram: 'https://www.instagram.com/trustfinanz/', instagramHandle: '@trustfinanz'
};
const telNum = n => n.replace(/\s+/g, '');
const tel = n => 'tel:' + telNum(n);

const INDEX_TITLE = L.indexTitle;
const INDEX_DESC = L.indexDesc;
const INDEX_BLOG_DESC = L.indexBlogDesc;

// ---------- helpers ----------
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stripTags = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&rarr;|&larr;/g, '')
  .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&middot;/g, '·').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const words = s => (s.match(/\S+/g) || []).length;
const ld = obj => '    <script type="application/ld+json">\n' + JSON.stringify(obj, null, 2).replace(/<\//g, '<\\/').replace(/^/gm, '    ') + '\n    </script>\n';
// Pages one level deeper (/blog/<slug>/) need one more "../" on site-relative paths.
const deepen = html => html
  .replace(/(href|src)="\.\.\//g, '$1="../../')
  .replace(/url\('\.\.\//g, "url('../../")
  .replace(/href="\.\/"/g, 'href="../"');

// ---------- template (copied verbatim from the live blog page) ----------
// German pages use template/de/<file> when it exists, otherwise the shared file.
const T = f => {
  const de = path.join(SRC, 'template', 'de', f);
  return read(DE && fs.existsSync(de) ? de : path.join(SRC, 'template', f));
};
const gtag = T('gtag.html');
// German pages live one folder deeper (/de/blog/), so shared asset paths become root-absolute there.
const headAssets = (DE ? T('head-assets.html').replace(/(href|src)="\.\.\/assets\//g, '$1="/assets/').replace(/url\('\.\.\/assets\//g, "url('/assets/") : T('head-assets.html')).replace(/\n$/, '');
const header = T('header.html').replace(/\n$/, '');
const footer = T('footer.html').replace(/\n$/, '');
const hero = T('hero.html').replace(/\n$/, '');
const headEnd = T('head-end.html'); // site-wide motion CSS/JS, loaded last in <head>

// ---------- language switch + hreflang ----------
// Each page links to its counterpart in the other language (or that language's blog index).
const hasDe = dir => fs.existsSync(path.join(dir, 'article.de.json')) && fs.existsSync(path.join(dir, 'body.de.html'));
function langSwitch(enUrl, deUrl) {
  const path_ = u => u.replace(SITE, '');
  const link = (code, url, label) => (code === LANG
    ? `<a href="${path_(url)}" hreflang="${code}" lang="${code}" aria-current="true">${label}</a>`
    : `<a href="${path_(url)}" hreflang="${code}" lang="${code}">${label}</a>`);
  return `            <nav class="tf-lang" aria-label="${L.langSwitchAria}">${link('en', enUrl, 'EN')}<span class="tf-lang-sep" aria-hidden="true">|</span>${link('de', deUrl, 'DE')}</nav>`;
}
const withSwitch = (html, enUrl, deUrl) => html.replace('<!--LANG_SWITCH-->', langSwitch(enUrl, deUrl));
const hreflang = (enUrl, deUrl) => deUrl ? `
    <link rel="alternate" hreflang="en" href="${enUrl}" />
    <link rel="alternate" hreflang="de" href="${deUrl}" />
    <link rel="alternate" hreflang="x-default" href="${enUrl}" />` : '';

// ---------- load + check articles ----------
const errors = [], warnings = [];
const err = (slug, m) => errors.push(`${slug}: ${m}`);
const warn = (slug, m) => warnings.push(`${slug}: ${m}`);
const ART = path.join(SRC, 'articles');
const posts = [];
for (const slug of fs.readdirSync(ART).sort()) {
  const dir = path.join(ART, slug);
  if (slug.startsWith('_') || slug.startsWith('.') || !fs.statSync(dir).isDirectory()) continue;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) { err(slug, 'folder name must be lowercase words joined by hyphens (it becomes the URL)'); continue; }
  if (DE && !hasDe(dir)) continue; // no German version yet: the English page stays the only one
  let p;
  try { p = JSON.parse(read(path.join(dir, 'article.json'))); } catch (e) { err(slug, 'article.json: ' + e.message); continue; }
  if (DE) {
    // German fields override the English ones; dates, related, order, cta.division are inherited.
    let d;
    try { d = JSON.parse(read(path.join(dir, 'article.de.json'))); } catch (e) { err(slug, 'article.de.json: ' + e.message); continue; }
    p = Object.assign({}, p, d, { card: Object.assign({}, p.card, d.card), cta: Object.assign({}, p.cta, d.cta, { division: p.cta && p.cta.division }) });
    p.language = 'de-CH';
  }
  try { p.body = read(path.join(dir, DE ? 'body.de.html' : 'body.html')).replace(/\s+$/, '') + '\n'; } catch (e) { err(slug, (DE ? 'body.de.html' : 'body.html') + ' missing'); continue; }
  p.slug = slug;
  p.url = BLOG + slug + '/';
  p.enUrl = BLOG_EN + slug + '/';
  p.deUrl = DE || hasDe(dir) ? BLOG_DE + slug + '/' : null;
  posts.push(p);
}
const bySlug = Object.fromEntries(posts.map(p => [p.slug, p]));
// German build: only link to related articles that have a German version too.
if (DE) for (const p of posts) if (Array.isArray(p.related)) p.related = p.related.filter(r => bySlug[r]);

const REQUIRED = ['title', 'seoTitle', 'description', 'datePublished', 'publishedLabel', 'readTime', 'section', 'eyebrow', 'byline', 'tab', 'card', 'keywords', 'takeaways', 'related', 'cta'];
const unesc = s => s.replace(/&amp;/g, '&');
for (const p of posts) {
  const before = errors.length;
  for (const k of REQUIRED) if (p[k] === undefined || p[k] === '' || (Array.isArray(p[k]) && !p[k].length)) err(p.slug, `missing "${k}"`);
  if (errors.length > before) continue; // other checks need these fields
  p.dateModified = p.dateModified || p.datePublished;
  for (const k of ['datePublished', 'dateModified']) if (!/^\d{4}-\d{2}-\d{2}$/.test(p[k])) err(p.slug, `${k} must look like 2026-12-08`);
  if (p.dateModified < p.datePublished) err(p.slug, 'dateModified is before datePublished');
  if (unesc(p.seoTitle).length > 70) err(p.slug, `seoTitle is ${p.seoTitle.length} chars (max 70)`);
  if (p.description.length < 110 || p.description.length > 165) err(p.slug, `description is ${p.description.length} chars (needs 110–165)`);
  for (const k of ['eyebrow', 'readTime', 'excerpt', 'footer']) if (!p.card[k]) err(p.slug, `missing "card.${k}"`);
  for (const k of ['heading', 'text', 'label', 'division']) if (!p.cta[k]) err(p.slug, `missing "cta.${k}"`);
  if (p.cta.division && !DIVISIONS.includes(p.cta.division)) err(p.slug, `cta.division must be one of: ${DIVISIONS.join(', ')}`);
  for (const r of p.related) if (!bySlug[r]) err(p.slug, `related article "${r}" does not exist`); else if (r === p.slug) err(p.slug, 'related lists itself');
  if (p.takeaways.length < 3) warn(p.slug, 'fewer than 3 takeaways');
  if (/<h1[\s>]/.test(p.body)) err(p.slug, 'body.html must not contain an <h1> (the build adds it from "title")');
  if (/Key Takeaways<\/p>/.test(p.body)) err(p.slug, 'body.html must not contain Key Takeaways (the build adds them)');
  if (/<section id="sources">/.test(p.body)) err(p.slug, 'put sources in article.json "sources", not in body.html');
  for (const s of p.sources || []) if (!Array.isArray(s) || s.length !== 2 || !/^https?:\/\//.test(s[1])) err(p.slug, 'each source must be ["Label", "https://..."]');
  p.faqs = faqFrom(p.body);
  if (/<section id="faq">/.test(p.body)) {
    if (p.faqs.length < 3) err(p.slug, `FAQ section has ${p.faqs.length} questions (need at least 3; 5 recommended)`);
    for (const [q, a] of p.faqs) if (words(a) > 60) warn(p.slug, `FAQ answer over 60 words: "${q}"`);
  } else if (p.datePublished >= '2026-12-01') warn(p.slug, 'no <section id="faq"> — FAQ rich results and AI answers work best with 5 short Q&As');
}
const legacy = {};
for (const p of posts) if (p.legacyId) { if (legacy[p.legacyId]) err(p.slug, 'duplicate legacyId ' + p.legacyId); legacy[p.legacyId] = p.slug; }
if (errors.length) {
  console.error('\nBUILD STOPPED — fix these in blog-src/articles:\n  ' + errors.join('\n  ') + '\n');
  process.exit(1);
}

// Newest first; same date → "order" (lower first) → folder name.
posts.sort((a, b) => (b.datePublished.localeCompare(a.datePublished)) || ((a.order ?? 999) - (b.order ?? 999)) || a.slug.localeCompare(b.slug));
const LATEST = posts.reduce((m, p) => p.dateModified > m ? p.dateModified : m, '0000-00-00');

function faqFrom(body) {
  const sec = body.match(/<section id="faq">([\s\S]*?)<\/section>/);
  if (!sec) return [];
  const out = [];
  for (const m of sec[1].matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)) out.push([stripTags(m[1]), stripTags(m[2])]);
  return out;
}

// ---------- shared fragments (same classes as the original site) ----------
const TAB_ACTIVE = 'topic-tab px-5 py-2.5 text-xs font-medium uppercase tracking-wider transition-colors bg-on-background text-white whitespace-nowrap';
const TAB_IDLE = 'topic-tab px-5 py-2.5 text-xs font-medium uppercase tracking-wider transition-colors bg-surface-container hover:bg-surface-container-high text-on-surface whitespace-nowrap';
const NAV_PRIMARY = 'text-xs uppercase tracking-widest text-primary hover:underline font-semibold';
const NAV_NEUTRAL = 'text-xs uppercase tracking-widest text-on-surface hover:text-primary font-semibold';
const LINK = 'hover:text-primary transition-colors font-medium';

function tabsNav(inner, id) {
  return `        <!-- ══════════════════════════════════════════════════
             TOPIC TABS / SELECTOR
        ══════════════════════════════════════════════════ -->
        <nav aria-label="${L.topicsAria}" class="bg-white border-b border-surface-container-highest sticky top-20 z-40">
            <div class="max-w-[1440px] mx-auto px-sp-md">
                <div${id ? ` id="${id}"` : ''} class="flex items-center gap-2 overflow-x-auto py-4 scrollbar-none">
${inner}
                </div>
            </div>
        </nav>`;
}
const tabLink = (href, id, label, on) => `                    <a href="${href}" id="${id}" class="${on ? TAB_ACTIVE : TAB_IDLE}"${on ? ' aria-current="page"' : ''}>
                        ${label}
                    </a>`;
// Index: every tab is static. Article pages: "All Articles" is static, nav.js adds the rest.
const indexTabs = () => tabsNav([tabLink('./', 'tab-all', L.allArticles, true), ...posts.map(p => tabLink(p.slug + '/', 'tab-' + p.slug, esc(p.tab), false))].join('\n'));
const postTabs = p => tabsNav(tabLink('../', 'tab-all', L.allArticles, false), 'tf-topic-tabs') + `
        <script src="../nav.js" data-slug="${p.slug}"></script>`;

// One-line contact strip (post header + index hero), using existing utility classes only.
const contactStrip = indent => `${indent}<p class="mt-4 text-xs text-on-surface-variant">
${indent}    ${L.speakTo} ${CONTACT.company}, ${CONTACT.city}: <a href="${tel(CONTACT.phone)}" class="${LINK}">${CONTACT.phone}</a> &middot; ${L.mobile} <a href="${tel(CONTACT.mobile)}" class="${LINK}">${CONTACT.mobile}</a> &middot; <a href="mailto:${CONTACT.email}" class="${LINK}">${CONTACT.email}</a> &middot; Instagram <a href="${CONTACT.instagram}" class="${LINK}" target="_blank" rel="noopener">${CONTACT.instagramHandle}</a>
${indent}</p>`;

function contactBlock(p) {
  return `
                    <div class="bg-surface-container p-8 my-10 border-l-2 border-primary">
                        <h3 class="text-lg font-medium text-on-background mb-4">${esc(p.cta.heading)}</h3>
                        <p class="text-sm text-on-surface-variant mb-6">
                            ${esc(p.cta.text)}
                        </p>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-on-surface">
                            <div>
                                <p class="font-semibold text-primary uppercase tracking-wider text-[11px] mb-2">${L.hq}</p>
                                <p><strong>${CONTACT.company}</strong></p>
                                <p>${CONTACT.street}</p>
                                <p>${CONTACT.postcode} ${CONTACT.city} &mdash; ${CONTACT.country}</p>
                            </div>
                            <div>
                                <p class="font-semibold text-primary uppercase tracking-wider text-[11px] mb-2">${L.channels}</p>
                                <p class="mb-1"><strong class="text-on-surface-variant">${L.telLabel}</strong> <a href="${tel(CONTACT.phone)}" class="${LINK}">${CONTACT.phone}</a></p>
                                <p class="mb-1"><strong class="text-on-surface-variant">${L.mobileLabel}</strong> <a href="${tel(CONTACT.mobile)}" class="${LINK}">${CONTACT.mobile}</a></p>
                                <p class="mb-1"><strong class="text-on-surface-variant">${L.emailLabel}</strong> <a href="mailto:${CONTACT.email}" class="${LINK}">${CONTACT.email}</a></p>
                                <p><strong class="text-on-surface-variant">${L.socialLabel}</strong> <a href="${CONTACT.instagram}" class="${LINK}" target="_blank" rel="noopener">${CONTACT.instagramHandle}</a></p>
                            </div>
                        </div>
                        <div class="mt-6 pt-6 border-t border-surface-container-highest">
                            <a href="${SITE_PREFIX}?division=${encodeURIComponent(p.cta.division)}#contact" class="inline-block bg-primary text-white text-xs uppercase px-6 py-3 font-semibold tracking-wider hover:bg-primary-hover transition-colors">
                                ${esc(p.cta.label)}
                            </a>
                        </div>
                    </div>`;
}

// "In this article" list built from <section id="..."><h2>…</h2> pairs (only when there are 4+ sections).
// Helps readers jump, and gives Google and AI answer engines clean anchor links to cite.
function tocFor(body) {
  const items = [...body.matchAll(/<section id="([a-z0-9-]+)">\s*<h2>([\s\S]*?)<\/h2>/g)].map(m => [m[1], m[2].trim()]);
  if (items.length < 4) return '';
  return `                    <nav aria-label="${L.toc}" class="my-8">
                        <p class="font-eyebrow text-eyebrow uppercase text-primary mb-2">${L.toc}</p>
                        <ol>
${items.map(([id, h]) => `                            <li><a href="#${id}">${h}</a></li>`).join('\n')}
                        </ol>
                    </nav>

`;
}

// Enquiry box placed just before the FAQ, where readers who have understood the problem decide to act.
// Same classes as the contact box at the end of the article.
function midCta(p) {
  return `                    <div class="bg-surface-container p-8 my-10 border-l-2 border-primary">
                        <h3 class="text-lg font-medium text-on-background mb-4">${L.midCtaHeading}</h3>
                        <p class="text-sm text-on-surface-variant mb-6">${L.midCtaText}</p>
                        <div class="flex flex-wrap gap-4">
                            <a href="${tel(CONTACT.phone)}" class="inline-block bg-primary text-white text-xs uppercase px-6 py-3 font-semibold tracking-wider hover:bg-primary-hover transition-colors">${L.midCtaCall} ${CONTACT.phone}</a>
                            <a href="mailto:${CONTACT.email}?subject=${encodeURIComponent('Enquiry: ' + p.title)}" class="inline-block bg-primary text-white text-xs uppercase px-6 py-3 font-semibold tracking-wider hover:bg-primary-hover transition-colors">${L.midCtaEmail}</a>
                            <a href="${SITE_PREFIX}?division=${encodeURIComponent(p.cta.division)}#contact" class="inline-block bg-primary text-white text-xs uppercase px-6 py-3 font-semibold tracking-wider hover:bg-primary-hover transition-colors">${L.midCtaForm}</a>
                        </div>
                    </div>

`;
}
const dateLabel = d => new Date(d + 'T12:00:00Z').toLocaleDateString(L.dateLocale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function authorBox() {
  return `
                    <div class="mt-10 pt-6 border-t border-surface-container-highest">
                        <p class="font-eyebrow text-eyebrow uppercase text-primary mb-2">${L.aboutAuthor}</p>
                        <p class="text-sm text-on-surface-variant"><strong class="text-on-surface">${esc(AUTHOR)}</strong> ${esc(L.authorBio.slice(AUTHOR.length + 1))}</p>
                    </div>
`;
}

function articleHtml(p) {
  let body = p.body;
  const firstSection = body.indexOf('                    <section id=');
  const toc = tocFor(body);
  if (toc && firstSection > -1) body = body.slice(0, firstSection) + toc + body.slice(firstSection);
  const faqAt = body.indexOf('                    <section id="faq">');
  if (faqAt > -1) body = body.slice(0, faqAt) + midCta(p) + body.slice(faqAt);
  if (p.sources && p.sources.length) {
    body += `
                    <section id="sources">
                    <h2>${L.sources}</h2>
                    <ul>
${p.sources.map(([t, u]) => `                        <li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('\n')}
                    </ul>
                    </section>
`;
  }
  const takeaways = `
                    <div class="stat-highlight">
                        <p class="font-eyebrow text-eyebrow uppercase text-primary mb-2">${L.takeaways}</p>
                        <ul style="margin-bottom:0">
${p.takeaways.map(t => `                            <li>${esc(t)}</li>`).join('\n')}
                        </ul>
                    </div>
`;
  const related = `
                    <p><strong>${L.related}</strong> ${p.related.map(r => `<a href="../${r}/">${esc(bySlug[r].title)}</a>`).join(' &middot; ')}</p>
`;
  const disclaimer = p.disclaimer ? `\n\n                    <p><em>${esc(p.disclaimer)}</em></p>` : '';
  return `        <!-- ══════════════════════════════════════════════════
             FULL ARTICLE: ${p.title.toUpperCase()}
        ══════════════════════════════════════════════════ -->
        <article id="article-${p.slug}" class="py-sp-xl">
            <div class="max-w-[960px] mx-auto px-sp-md">
                <div class="mb-10 pb-8 border-b border-surface-container-highest">
                    <div class="flex items-center gap-3 mb-4">
                        <span class="font-eyebrow text-eyebrow uppercase text-primary tracking-widest">${esc(p.eyebrow)}</span>
                        <span class="text-xs text-on-surface-variant">|</span>
                        <span class="text-xs text-on-surface-variant">${L.published} <time datetime="${p.datePublished}">${esc(p.publishedLabel)}</time></span>
                        <span class="text-xs text-on-surface-variant">|</span>${p.dateModified > p.datePublished ? `
                        <span class="text-xs text-on-surface-variant">${L.updated} <time datetime="${p.dateModified}">${dateLabel(p.dateModified)}</time></span>
                        <span class="text-xs text-on-surface-variant">|</span>` : ''}
                        <span class="text-xs text-on-surface-variant">${esc(p.readTime)}</span>
                    </div>
                    <h1 class="font-h1-mobile md:font-h1 text-h1-mobile md:text-h1 text-on-background tracking-tight mb-6">
                        ${esc(p.title)}
                    </h1>
                    <div class="flex items-center justify-between flex-wrap gap-4 text-xs text-on-surface-variant">
                        <p class="font-medium text-on-surface">${esc(L.byline)}</p>
                        <a href="../" class="text-primary hover:underline uppercase text-[11px] font-semibold tracking-wider flex items-center gap-1">
                            ${L.backToAll}
                        </a>
                    </div>
${contactStrip('                    ')}
                </div>

                <div class="article-content">
${body}${takeaways}${related}${authorBox()}${contactBlock(p)}${disclaimer}
                </div>

                <nav id="tf-post-nav" aria-label="${L.moreAria}" class="mt-12 pt-8 border-t border-surface-container-highest flex justify-between items-center">
                    <a href="../" class="${NAV_NEUTRAL}">
                        &larr; ${L.allArticles}
                    </a>
                    <a href="../" class="${NAV_NEUTRAL}">
                        ${L.allArticles} &rarr;
                    </a>
                </nav>
            </div>
        </article>`;
}

// ---------- page assembly ----------
// English articles can target a market (en-AU, en-GB, en-US); German pages are always de-CH.
const pageLang = p => (!DE && p && p.language) ? p.language : L.htmlLang;
function headFor({ title, desc, canonical, type, p, jsonld, depth, hreflangTags }) {
  const metaArticle = type === 'article' ? `
    <meta property="article:published_time" content="${p.datePublished}" />
    <meta property="article:modified_time" content="${p.dateModified}" />
    <meta property="article:section" content="${esc(p.section)}" />
    <meta property="article:author" content="${CONTACT.company}" />${p.keywords.map(k => `\n    <meta property="article:tag" content="${esc(k)}" />`).join('')}` : '';
  return `<!DOCTYPE html>
<html class="scroll-smooth" lang="${pageLang(p)}">

<head>
${gtag}    <meta charset="utf-8" />
    <meta content="width=device-width, initial-scale=1.0" name="viewport" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
    <meta name="author" content="${esc(AUTHOR)}, ${CONTACT.company}" />
    <link rel="canonical" href="${canonical}" />${hreflangTags || ''}
${depth === 0 ? headAssets : deepen(headAssets)}

    <!-- Open Graph / Twitter -->
    <meta property="og:site_name" content="${CONTACT.company}" />
    <meta property="og:locale" content="${pageLang(p).includes('-') ? pageLang(p).replace('-', '_') : L.ogLocale}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:alt" content="${CONTACT.company} logo" />${metaArticle}
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(desc)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />

    <!-- Structured data -->
${jsonld}
${headEnd}</head>
`;
}

const MENU_SCRIPT = `    <script>
        // Mobile menu toggle
        document.addEventListener('DOMContentLoaded', () => {
            const menuBtn = document.getElementById('mobile-menu-btn');
            const menuPanel = document.getElementById('mobile-menu-panel');
            if (menuBtn && menuPanel) {
                menuBtn.addEventListener('click', () => menuPanel.classList.toggle('hidden'));
            }
        });
    </script>`;

function bodyShell(depth, mainInner, extraScript = '', sw = ['', '']) {
  const hdr = withSwitch(header, sw[0], sw[1]);
  return `
<body class="min-h-screen flex flex-col">

${depth === 0 ? hdr : deepen(hdr)}

    <!-- Main Content Area -->
    <main class="flex-1">

${mainInner}

    </main>

${depth === 0 ? footer : deepen(footer)}

${extraScript}${MENU_SCRIPT}

</body>
</html>
`;
}

const ORG = {
  '@type': ['Organization', 'FinancialService'], '@id': SITE + '/#organization', name: CONTACT.company, url: SITE + '/',
  logo: { '@type': 'ImageObject', url: SITE + '/assets/images/Top-Logo.png' },
  email: CONTACT.email, telephone: telNum(CONTACT.phone),
  address: { '@type': 'PostalAddress', streetAddress: CONTACT.street, postalCode: CONTACT.postcode, addressLocality: CONTACT.city, addressRegion: 'ZG', addressCountry: CONTACT.countryCode },
  contactPoint: [
    { '@type': 'ContactPoint', telephone: telNum(CONTACT.phone), contactType: 'customer service', email: CONTACT.email, availableLanguage: ['en', 'de'] },
    { '@type': 'ContactPoint', telephone: telNum(CONTACT.mobile), contactType: 'sales' }
  ],
  sameAs: [CONTACT.instagram]
};

// ---------- render everything in memory ----------
const files = new Map(); // relative path -> content

for (const p of posts) {
  const art = articleHtml(p);
  // Word count = the article body only (up to Key Takeaways), in either language.
  const from = art.indexOf('<div class="article-content">'), to = art.indexOf(`mb-2">${L.takeaways}</p>`);
  const text = stripTags(from > -1 && to > from ? art.slice(from, to) : art);
  p.words = words(text);
  const graph = [
    ORG,
    {
      '@type': 'BlogPosting', '@id': p.url + '#article', mainEntityOfPage: { '@type': 'WebPage', '@id': p.url },
      url: p.url, headline: p.title, description: p.description, image: [OG_IMAGE],
      datePublished: p.datePublished, dateModified: p.dateModified, inLanguage: DE ? L.inLanguage : (p.language || 'en'),
      author: { '@type': 'Organization', '@id': SITE + '/#editorial-desk', name: AUTHOR + ', ' + CONTACT.company, url: BLOG, parentOrganization: { '@id': SITE + '/#organization' } }, publisher: { '@id': SITE + '/#organization' },
      articleSection: p.section, keywords: p.keywords.join(', '), wordCount: p.words,
      about: p.keywords.slice(0, 3).map(k => ({ '@type': 'Thing', name: k })),
      // Speakable: the lead answer and the FAQ are the parts voice and AI assistants should read out.
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.article-content > p:first-child', '#faq'] },
      isPartOf: { '@type': 'Blog', '@id': BLOG + '#blog', name: BLOG_NAME, url: BLOG }
    },
    {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: L.home, item: HOME },
        { '@type': 'ListItem', position: 2, name: L.insights, item: BLOG },
        { '@type': 'ListItem', position: 3, name: p.title, item: p.url }
      ]
    }
  ];
  if (p.faqs.length) graph.push({
    '@type': 'FAQPage', '@id': p.url + '#faq',
    mainEntity: p.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
  });
  files.set(p.slug + '/index.html',
    headFor({ title: p.seoTitle, desc: p.description, canonical: p.url, type: 'article', p, depth: 1, hreflangTags: hreflang(p.enUrl, p.deUrl), jsonld: ld({ '@context': 'https://schema.org', '@graph': graph }) })
    + bodyShell(1, postTabs(p) + '\n\n' + art, '', [p.enUrl, p.deUrl || BLOG_DE]));
}

// ---------- SEO / AEO / GEO quality check ----------
// Runs on every article that has a FAQ section (the current article format). These are advice,
// not errors: the build still publishes, but the report lists what would make the page stronger.
const seoNotes = [];
const tokens = s => stripTags(String(s)).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 3);
// Loose match so plurals and word forms count (letter/letters, Australia/Australian, Bankgarantie/Bankgarantien).
const sameWord = (x, y) => x === y || (Math.min(x.length, y.length) >= 5 && (x.startsWith(y) || y.startsWith(x)));
const coverage = (kw, text) => { const k = tokens(kw), t = tokens(text); return k.length ? k.filter(w => t.some(v => sameWord(w, v))).length / k.length : 1; };
let seoChecked = 0, seoPassed = 0;
for (const p of posts) {
  if (!p.faqs.length) continue;
  seoChecked++;
  const notes = [];
  const kw = p.keywords[0];
  const lead = (p.body.match(/<p[^>]*>([\s\S]*?)<\/p>/) || ['', ''])[1];
  if (coverage(kw, p.seoTitle) < 0.5 && coverage(kw, p.title) < 0.5) notes.push(`main keyword "${kw}" is not in the title`);
  if (coverage(kw, p.description) < 0.5) notes.push(`main keyword "${kw}" is not in the meta description`);
  if (coverage(kw, lead) < 0.5) notes.push(`main keyword "${kw}" is not in the opening answer paragraph`);
  if (!/<strong>[^<]{40,}<\/strong>/.test(p.body)) notes.push('no bold one-sentence definition (AI answers quote these)');
  if (!/<table[\s>]/.test(p.body)) notes.push('no comparison table');
  if (p.words < 1200) notes.push(`${p.words} words (aim for 1,200+)`);
  const internal = new Set([...p.body.matchAll(/href="\.\.\/([a-z0-9-]+)\/"/g)].map(m => m[1]));
  if (internal.size < 3) notes.push(`${internal.size} links to other articles in the body (aim for 3+)`);
  if (!p.sources || p.sources.length < 3) notes.push(`${(p.sources || []).length} sources (aim for 3+ authoritative sources)`);
  if (p.faqs.length !== 5) notes.push(`${p.faqs.length} FAQs (aim for 5)`);
  if (notes.length) seoNotes.push(`${p.slug}:\n      - ${notes.join('\n      - ')}`); else seoPassed++;
}

// nav.js — tabs + prev/next for every article page, regenerated on each build.
files.set('nav.js', `/* Generated by blog-src/build.js — do not edit by hand. Article tabs and prev/next links. */
(function () {
    var POSTS = ${JSON.stringify(posts.map(p => ({ s: p.slug, t: p.tab })))};
    var ACTIVE = ${JSON.stringify(TAB_ACTIVE)};
    var IDLE = ${JSON.stringify(TAB_IDLE)};
    var PRIMARY = ${JSON.stringify(NAV_PRIMARY)};
    var me = document.currentScript;
    var slug = me ? me.getAttribute('data-slug') : '';
    function link(href, cls, text, rel) {
        var a = document.createElement('a');
        a.href = href; a.className = cls; a.textContent = text;
        if (rel) a.rel = rel;
        return a;
    }
    var bar = document.getElementById('tf-topic-tabs');
    if (bar) {
        POSTS.forEach(function (p) {
            var on = p.s === slug;
            var a = link('../' + p.s + '/', on ? ACTIVE : IDLE, p.t);
            a.id = 'tab-' + p.s;
            if (on) a.setAttribute('aria-current', 'page');
            bar.appendChild(a);
            if (on) bar.scrollLeft = Math.max(0, a.offsetLeft - 24);
        });
    }
    function fillPrevNext() {
        var nav = document.getElementById('tf-post-nav');
        var i = -1;
        for (var k = 0; k < POSTS.length; k++) if (POSTS[k].s === slug) i = k;
        if (!nav || i < 0) return;
        var prev = POSTS[i - 1], next = POSTS[i + 1];
        if (prev) nav.replaceChild(link('../' + prev.s + '/', PRIMARY, '\\u2190 ' + ${JSON.stringify(L.prev)} + prev.t, 'prev'), nav.children[0]);
        if (next) nav.replaceChild(link('../' + next.s + '/', PRIMARY, ${JSON.stringify(L.next)} + next.t + ' \\u2192', 'next'), nav.children[1]);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fillPrevNext); else fillPrevNext();

    // Lead attribution: remember the last article read, so the contact form email can say which
    // article brought the enquiry. Stores only the page path in this browser, no personal data.
    try { localStorage.setItem('tf_source', location.pathname); } catch (e) {}
    // Google Analytics events for every contact click, tagged with the article.
    // Mark "contact_click" as a key event in GA4 to see enquiries per article.
    document.addEventListener('click', function (e) {
        var a = e.target && e.target.closest ? e.target.closest('a') : null;
        if (!a) return;
        var h = a.getAttribute('href') || '';
        var method = h.indexOf('tel:') === 0 ? 'phone' : h.indexOf('mailto:') === 0 ? 'email'
            : h.indexOf('instagram.com') > -1 ? 'instagram' : h.indexOf('#contact') > -1 ? 'enquiry_form' : '';
        if (method && typeof window.gtag === 'function') {
            window.gtag('event', 'contact_click', { method: method, article: slug, page_language: document.documentElement.lang });
        }
    });
})();
`);

// Index page
const CARD_CLASS = 'bg-white border border-surface-container-highest p-8 flex flex-col justify-between hover:border-primary transition-all group cursor-pointer';
const card = (p, n) => `                    <!-- Card ${n}: ${p.tab} -->
                    <article class="${CARD_CLASS}" onclick="window.location.href='${p.slug}/'">
                        <div>
                            <div class="flex items-center justify-between mb-4">
                                <span class="font-eyebrow text-eyebrow uppercase text-primary tracking-widest">${esc(p.card.eyebrow)}</span>
                                <span class="text-xs text-on-surface-variant">${esc(p.card.readTime)}</span>
                            </div>
                            <h2 class="font-h2-mobile text-h2-mobile text-on-background group-hover:text-primary transition-colors mb-4">
                                <a href="${p.slug}/">${esc(p.card.title || p.title + '.')}</a>
                            </h2>
                            <p class="font-body text-body text-on-surface-variant line-clamp-3 mb-6">
                                ${esc(p.card.excerpt)}
                            </p>
                        </div>
                        <div class="pt-6 border-t border-surface-container flex items-center justify-between">
                            <span class="text-xs text-on-surface-variant">${esc(p.card.footer)}</span>
                            <a href="${p.slug}/" class="font-button text-button uppercase text-primary group-hover:underline" aria-label="${L.readArticleAria}${esc(p.title)}">${L.readArticle}</a>
                        </div>
                    </article>`;
const listSection = `        <!-- ══════════════════════════════════════════════════
             ARTICLE LIST VIEW
        ══════════════════════════════════════════════════ -->
        <section id="article-list-view" class="py-sp-xl" aria-label="${L.listAria}">
            <div class="max-w-[1440px] mx-auto px-sp-md">
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-sp-lg">

${posts.map((p, i) => card(p, i + 1)).join('\n\n')}

                </div>
            </div>
        </section>`;
const heroWithContact = hero.replace(/(\n\s*<\/p>)(\n\s*<\/div>\n\s*<\/div>\n\s*<\/section>)$/, (_, a, b) => a + '\n' + contactStrip('                    ') + b);
if (heroWithContact === hero) throw new Error('could not place contact line in hero.html');
const LEGACY_SCRIPT = `    <script>
        // Legacy URLs (/blog/?article=gold or /blog/#gold) now live on their own pages.
        (function () {
            var map = ${JSON.stringify(legacy)};
            var q = new URLSearchParams(window.location.search).get('article');
            var h = window.location.hash.replace('#', '');
            var slug = map[q] || map[h];
            if (slug) window.location.replace(slug + '/');
        })();
    </script>
`;
const indexGraph = [
  ORG,
  {
    '@type': 'Blog', '@id': BLOG + '#blog', name: BLOG_NAME, url: BLOG, description: INDEX_BLOG_DESC,
    inLanguage: L.inLanguage, publisher: { '@id': SITE + '/#organization' },
    blogPost: posts.map(p => ({ '@type': 'BlogPosting', '@id': p.url + '#article', headline: p.title, url: p.url, datePublished: p.datePublished, dateModified: p.dateModified }))
  },
  { '@type': 'ItemList', itemListElement: posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: p.url, name: p.title })) },
  {
    '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: L.home, item: HOME },
      { '@type': 'ListItem', position: 2, name: L.insights, item: BLOG }
    ]
  }
];
const anyDe = DE || posts.some(p => p.deUrl);
files.set('index.html', headFor({ title: INDEX_TITLE, desc: INDEX_DESC, canonical: BLOG, type: 'website', depth: 0, hreflangTags: anyDe ? hreflang(BLOG_EN, BLOG_DE) : '', jsonld: ld({ '@context': 'https://schema.org', '@graph': indexGraph }) })
  + bodyShell(0, heroWithContact + '\n\n' + indexTabs() + '\n\n' + listSection, DE ? '' : LEGACY_SCRIPT, [BLOG_EN, BLOG_DE]));

files.set('sitemap-blog.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${BLOG}</loc><lastmod>${LATEST}</lastmod></url>
${posts.map(p => `  <url><loc>${p.url}</loc><lastmod>${p.dateModified}</lastmod></url>`).join('\n')}
</urlset>
`);

if (!DE) files.set('htaccess-redirects.txt', `# Add to the site's root .htaccess (Apache). Sends old ?article= URLs to the new pages with a 301.
RewriteEngine On
${posts.filter(p => p.legacyId).map(p => `RewriteCond %{QUERY_STRING} (^|&)article=${p.legacyId}(&|$)
RewriteRule ^blog/?(index\\.html)?$ /blog/${p.slug}/? [R=301,L]`).join('\n')}
`);

// ---------- site-root files: sitemap.xml, robots.txt, llms.txt ----------
// Only touched when they exist next to the output folder (the real site, not test builds).
// Non-blog entries are kept exactly as they are; only the blog part is managed here.
const ROOT = DE ? path.join(OUT, '..', '..') : path.join(OUT, '..');
const ROOT_REL = DE ? '../../' : '../'; // site-root files, relative to OUT
const rootFile = f => fs.existsSync(path.join(ROOT, f)) ? read(path.join(ROOT, f)) : null;

const siteMap = rootFile('sitemap.xml');
if (siteMap) {
  const blocks = siteMap.match(/[ \t]*<url>[\s\S]*?<\/url>\n?/g) || [];
  const keep = blocks.filter(b => !b.includes('<loc>' + BLOG));
  const urlBlock = (loc, mod) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${mod}</lastmod>\n  </url>\n`;
  const blogBlocks = [urlBlock(BLOG, LATEST), ...posts.map(p => urlBlock(p.url, p.dateModified))];
  const head = siteMap.slice(0, siteMap.indexOf(blocks[0] || '</urlset>'));
  files.set(ROOT_REL + 'sitemap.xml', head + keep.map(b => b.replace(/\n?$/, '\n')).join('') + blogBlocks.join('') + '</urlset>\n');
}

const robots = rootFile('robots.txt');
const BLOG_SITEMAP_LINE = `Sitemap: ${BLOG}sitemap-blog.xml`;
if (!DE && robots !== null && !robots.includes(BLOG_SITEMAP_LINE)) {
  files.set(ROOT_REL + 'robots.txt', robots.replace(/\s*$/, '\n') + BLOG_SITEMAP_LINE + '\n');
}

// llms.txt (read by AI assistants): add any article that is not listed yet under "## More insights".
const llms = rootFile('llms.txt');
if (!DE && llms !== null) {
  const missing = posts.filter(p => !llms.includes(p.url));
  if (missing.length) {
    const lines = missing.map(p => `- [${p.title}](${p.url}): ${p.description}`).join('\n') + '\n';
    const m = llms.match(/## More insights\n[\s\S]*?\n(?=\n## |\s*$)/);
    files.set(ROOT_REL + 'llms.txt', m ? llms.replace(m[0], m[0] + lines) : llms.replace(/\s*$/, '\n\n## More insights\n\n') + lines);
  }
}

// ---------- write + report what changed ----------
const report = { NEW: [], CHANGED: [], UNCHANGED: [] };
for (const [rel, content] of files) {
  const f = path.join(OUT, rel);
  const old = fs.existsSync(f) ? read(f) : null;
  const kind = old === null ? 'NEW' : old === content ? 'UNCHANGED' : 'CHANGED';
  report[kind].push(rel);
  if (kind !== 'UNCHANGED') { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); }
}
const stale = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter(d => fs.statSync(path.join(OUT, d)).isDirectory() && !bySlug[d]) : [];

console.log(`\nBuilt ${posts.length} ${DE ? 'German' : 'English'} articles into ${OUT}\n`);
for (const p of posts) console.log('  ' + p.datePublished + '  ' + p.slug.padEnd(60) + String(p.words).padStart(5) + ' words' + (p.faqs.length ? `  ${p.faqs.length} FAQs` : ''));
for (const kind of ['NEW', 'CHANGED']) if (report[kind].length) console.log(`\n${kind} (upload these; paths are relative to /blog/):\n  ` + report[kind].join('\n  '));
console.log(`\nUNCHANGED: ${report.UNCHANGED.length} files (no need to upload)`);
if (stale.length && PRUNE) {
  for (const d of stale) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });
  console.log('\nREMOVED (their article folder no longer exists):\n  ' + stale.join('\n  '));
} else if (stale.length) console.log('\nOLD FOLDERS with no source article (delete from the server if the article was removed):\n  ' + stale.join('\n  '));
if (warnings.length) console.log('\nWARNINGS:\n  ' + warnings.join('\n  '));
console.log(`\nSEO CHECK (${DE ? 'German' : 'English'}): ${seoPassed} of ${seoChecked} articles meet every check.` + (seoNotes.length ? '\n  ' + seoNotes.join('\n  ') : ''));

// ---------- validate the output ----------
console.log('\nValidating…');
try {
  const out = execFileSync(process.execPath, [path.join(SRC, 'validate.js'), OUT, DE ? '/de/blog/' : '/blog/'], { encoding: 'utf8' });
  const problems = out.split('\n').filter(l => l.startsWith('PROBLEM'));
  console.log(problems.length ? problems.join('\n') : '  all pages passed (' + out.trim().split('\n').pop() + ')');
  if (problems.length) process.exitCode = 1;
} catch (e) { console.log(e.stdout || e.message); process.exitCode = 1; }

// ---------- German blog ----------
// After the English build, build /de/blog/ from the article.de.json + body.de.html files.
if (!DE && !ARGS.includes('--no-de') && !ARGS.some(a => !a.startsWith('--')) && posts.some(p => p.deUrl)) {
  console.log('\n──────── German blog (/de/blog/) ────────');
  try {
    execFileSync(process.execPath, [__filename, '--lang=de', ...(PRUNE ? ['--prune'] : [])], { stdio: 'inherit' });
  } catch (e) { process.exitCode = 1; }
}
