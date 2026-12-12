# TrustFinanz blog: one folder per article

Each article lives in its own folder under `articles/`. The build turns them into the static pages in `../blog/`. Those pages use the same design, header, footer, CSS and fonts as the live site.

```
blog-src/
  build.js          builds ../blog/ (run this)
  validate.js       checks the output (the build runs it for you)
  template/         header, footer, hero, analytics and CSS copied from the live blog page
  articles/
    _template/      copy this to start a new article (ignored by the build)
    <slug>/
      article.json  title, SEO fields, card text, takeaways, sources, contact box
      body.html     the article itself
```

## Add a new article on github.com (no software needed)

The workflow in `.github/workflows/build-blog.yml` runs the build on GitHub every time something in `blog-src/` changes. It then saves the updated `blog/` pages to the repository for you.

1. In the repository, open `blog-src/articles/_template/article.json`, click **Raw**, and copy everything.
2. Go back to the repository's main page and click **Add file → Create new file**.
3. In the name box, type `blog-src/articles/your-article-slug/article.json`. Each `/` you type creates a folder.
4. Paste the text, edit it for the new article, then click **Commit changes**.
5. Repeat steps 1–4 for `body.html`, using `_template/body.html` and the name `blog-src/articles/your-article-slug/body.html`.
6. Open the **Actions** tab:
   - A green ✓ on **Build blog** means the pages were built and saved in `blog/`.
   - A red ✗ means the build found a problem, for example a title that is too long. Click the run to read the reason, fix the file, and commit again.

To remove an article, delete its folder in `blog-src/articles/`. The next build deletes its page from `blog/`.

If your hosting publishes straight from the repository (GitHub Pages, Netlify, Vercel, Cloudflare Pages), the site updates by itself. If you upload to your host separately, upload the `blog/` files listed in the build report. Open the Actions run to see the report.

## Add a new article on your own computer

1. Copy `articles/_template` and rename the copy to the URL slug you want, for example `articles/bank-guarantee-hospitals-australia`. The page will appear at `https://www.trustfinanz.ch/blog/bank-guarantee-hospitals-australia/`.
   - Use lowercase words joined by hyphens.
   - Folders starting with `_` are ignored, so you can keep drafts as `_draft-name`.
2. Fill in `article.json`:
   - `seoTitle`: at most 70 characters.
   - `description`: 110 to 165 characters.
   - `datePublished`: written as `YYYY-MM-DD`. Newest articles appear first.
   - `related`: the folder names of 2–3 existing articles.
   - `cta.division`: one of `Trust Gold`, `Trust Trade Finance`, `Trust Real Estate` or `General Inquiry`.
3. Write `body.html` by following the skeleton. Keep:
   - the TL;DR lead paragraph and the bold one-sentence definition;
   - the comparison table;
   - the "hypothetical, not a client case" label on scenarios;
   - 5 FAQs with answers under 50 words.

   Don't add an `<h1>`, Key Takeaways, Sources or the contact box. The build adds them from `article.json`.
4. Run the build:

   ```
   node blog-src/build.js
   ```

   The build checks every article before writing anything. If a field is missing, too long or points to an article that doesn't exist, it stops and tells you what to fix.
5. Upload only the files the build lists under NEW and CHANGED to `/blog/` on the server. Adding one article normally means uploading:
   - `<new-slug>/index.html`
   - `index.html`
   - `nav.js`
   - `sitemap-blog.xml`

   Every other article page stays the same, because the topic tabs and the prev/next links come from `nav.js`.
6. Optional: submit the new URL in Google Search Console and Bing Webmaster Tools to speed up indexing.

## Update or remove an article

- **Edit:** change the files, set `dateModified` to today, rebuild, and upload the changed files.
- **Remove:** delete the folder, rebuild, then delete `/blog/<slug>/` on the server. The build lists old folders that no longer have a source.

## What the build adds to every article

- Head tags: canonical URL, Open Graph and Twitter tags, and `article:*` tags.
- JSON-LD: Organization, BlogPosting and BreadcrumbList, plus FAQPage when there is a `<section id="faq">`.
- A contact line under the byline, Key Takeaways, Sources, Related reading, the full contact box and the disclaimer.

The build also keeps the site-root SEO files in step: it rewrites the blog URLs in `/sitemap.xml` (other pages are left as they are), adds the blog sitemap to `/robots.txt` once, and adds each new article to `/llms.txt` (the file AI assistants read).

Contact details (phones, email, Instagram and address) are set once at the top of `build.js` in `CONTACT`.

## German versions (/de/blog/)

Each article can have a German version next to the English files:

```
articles/<slug>/
  article.json      English (required)
  body.html         English (required)
  article.de.json   German: only the translated fields (title, seoTitle, description, publishedLabel,
                    readTime, section, eyebrow, byline, tab, card, keywords, takeaways, cta heading/text/label,
                    disclaimer, sources). Dates, related, order and cta.division come from article.json.
  body.de.html      German body, same HTML structure as body.html
```

- Follow `GLOSSARY.de.md` (Swiss Standard German, no "ß", formal "Sie", fixed terms).
- `node blog-src/build.js` builds English first, then German into `/de/blog/` automatically.
- The German interface text is in `build.js` (`I18N.de`); German header, footer and hero are in `template/de/`.
- Every page gets an EN | DE switch and hreflang links to its counterpart. An article without German files simply has no German page; its DE switch points to the German blog index.

## Enquiries and search visibility (added automatically to every article)

- **Contents list:** an "In this article" list built from the `<section id>` headings, for articles with 4+ sections. Readers can jump straight to a section, and Google and AI answer engines get clean anchor links.
- **Enquiry box before the FAQ:** Call, Email and Enquiry form buttons, in English and German. Readers who have just understood the problem can act straight away.
- **Lead tracking:** every phone, email, Instagram and enquiry-form click is sent to Google Analytics as `contact_click`, with the article name. Contact form emails also include a "Source" line naming the last article the visitor read. In GA4, go to Admin → Events and mark `contact_click` and `generate_lead` as key events to see enquiries per article.
- **Instant indexing:** after each publish, the GitHub workflow sends the new or changed article URLs to IndexNow (Bing, Copilot, Yandex; Bing also feeds ChatGPT search).
- **Structured data:** BlogPosting with `about` and `speakable`, FAQPage, BreadcrumbList and Organization. The page language follows `language` in article.json (en-AU, en-GB, en-US).
- **SEO check:** every build prints an "SEO CHECK" for each article. It covers whether the main keyword (the first one in `keywords`) appears in the title, description and opening answer, and whether there's a bold definition. It also checks for a table, 1,200+ words, 3+ links to other articles, 3+ sources and 5 FAQs. Fix what it lists before publishing.
