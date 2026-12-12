# Tailwind stylesheets

The site no longer uses the Tailwind Play CDN (`cdn.tailwindcss.com`). Each page group loads a small, prebuilt stylesheet instead:

| Stylesheet | Pages | Config |
|---|---|---|
| `assets/css/tw-home.css` | `/` | `home.config.js` |
| `assets/css/tw-divisions.css` | `/precious-metals/`, `/real-estate/` | `divisions.config.js` |
| `assets/css/tw-trade.css` | `/trade-finance/` | `trade.config.js` |
| `assets/css/tw-blog.css` | `/blog/` and every article | `blog.config.js` |

The configs are the pages' former inline `tailwind.config` objects, built with the same Tailwind version the CDN served (3.4.17, forms 0.5.10, container-queries 0.1.1), so the design is unchanged.

**Rebuilding:** the "Build blog" GitHub Action rebuilds these files automatically when any HTML page, article, config or site script changes. To build locally: `bash tailwind/build.sh` (needs Node.js).

**Adding a new page group:** copy one of the configs, point `content` at the new page, add its name to the loop in `build.sh`, and link `/assets/css/tw-<name>.css` just before `</head>`.

`/admin/` still uses the CDN on purpose (not public, not indexed).
