// Tailwind config for the divisions pages, copied from the page's former inline
// tailwind.config (Play CDN). Built by tailwind/build.sh into assets/css/tw-divisions.css.
module.exports = Object.assign({
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "error-container": "#ffdad6",
                        "tertiary-fixed-dim": "#71d3f6",
                        "on-tertiary-fixed": "#001f28",
                        "error": "#ba1a1a",
                        "on-surface": "#1a1c1c",
                        "on-background": "#1a1c1c",
                        "primary-fixed-dim": "#ffb4ab",
                        "surface-tint": "#bf0716",
                        "secondary-container": "#e5e2e1",
                        "on-secondary-fixed-variant": "#484646",
                        "tertiary-container": "#007f9d",
                        "on-surface-variant": "#5c403c",
                        "on-error-container": "#93000a",
                        "on-primary-container": "#fffbff",
                        "surface-container-lowest": "#ffffff",
                        "secondary-fixed": "#e5e2e1",
                        "outline": "#916f6b",
                        "inverse-surface": "#2f3131",
                        "on-secondary": "#ffffff",
                        "surface-container-high": "#e9e8e8",
                        "background": "#faf9f9",
                        "on-tertiary-container": "#fafdff",
                        "on-error": "#ffffff",
                        "secondary-fixed-dim": "#c9c6c5",
                        "secondary": "#5f5e5e",
                        "inverse-primary": "#ffb4ab",
                        "on-secondary-container": "#656464",
                        "tertiary": "#00647d",
                        "primary": "#bb0114",
                        "surface-variant": "#e3e2e2",
                        "primary-container": "#e0292a",
                        "on-primary-fixed": "#410002",
                        "tertiary-fixed": "#b8eaff",
                        "outline-variant": "#e6bdb8",
                        "on-primary-fixed-variant": "#93000d",
                        "inverse-on-surface": "#f1f0f0",
                        "surface-container-highest": "#e3e2e2",
                        "primary-fixed": "#ffdad6",
                        "surface-dim": "#dadada",
                        "on-tertiary": "#ffffff",
                        "surface-container-low": "#f4f3f3",
                        "on-primary": "#ffffff",
                        "surface": "#faf9f9",
                        "on-secondary-fixed": "#1c1b1b",
                        "surface-bright": "#faf9f9",
                        "surface-container": "#efeeed",
                        "on-tertiary-fixed-variant": "#004d61"
                    },
                    "borderRadius": {
                        "DEFAULT": "0.25rem",
                        "lg": "0.5rem",
                        "xl": "0.75rem",
                        "full": "9999px"
                    },
                    "spacing": {
                        "sp-lg": "64px",
                        "sp-xl": "96px",
                        "sp-sm": "16px",
                        "sp-md": "32px",
                        "sp-2xl": "128px",
                        "sp-xs": "8px",
                        "base": "8px"
                    },
                    "fontFamily": {
                        "button": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "eyebrow": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "h2": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "h1": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "h2-mobile": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "hero": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "hero-mobile": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "h1-mobile": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "body": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"]
                    },
                    "fontSize": {
                        "button": ["12px", { "lineHeight": "1", "letterSpacing": "0.1em", "fontWeight": "500" }],
                        "eyebrow": ["11px", { "lineHeight": "1", "letterSpacing": "0.12em", "fontWeight": "500" }],
                        "h2": ["44px", { "lineHeight": "1.3", "fontWeight": "300" }],
                        "h1": ["64px", { "lineHeight": "1.2", "fontWeight": "600" }],
                        "h2-mobile": ["28px", { "lineHeight": "1.3", "fontWeight": "300" }],
                        "hero": ["88px", { "lineHeight": "1.1", "letterSpacing": "-0.02em", "fontWeight": "300" }],
                        "hero-mobile": ["48px", { "lineHeight": "1.1", "fontWeight": "300" }],
                        "h1-mobile": ["36px", { "lineHeight": "1.2", "fontWeight": "600" }],
                        "body": ["16px", { "lineHeight": "1.7", "fontWeight": "400" }]
                    }
                }
            }
        }, {
  content: ["precious-metals/index.html", "real-estate/index.html", "de/precious-metals/index.html", "de/real-estate/index.html", "assets/js/*.js"],
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
});
