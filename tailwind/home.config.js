// Tailwind config for the home pages, copied from the page's former inline
// tailwind.config (Play CDN). Built by tailwind/build.sh into assets/css/tw-home.css.
module.exports = Object.assign({
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "surface-container-lowest": "#ffffff",
                        "surface-container-highest": "#e3e2e2",
                        "outline-variant": "#e6bdb8",
                        "background": "#faf9f9",
                        "on-secondary-container": "#656464",
                        "secondary-fixed": "#e5e2e1",
                        "tertiary-fixed": "#b8eaff",
                        "tertiary": "#00647d",
                        "on-secondary": "#ffffff",
                        "surface-container-low": "#f4f3f3",
                        "on-surface": "#1a1c1c",
                        "on-secondary-fixed-variant": "#484646",
                        "surface-bright": "#faf9f9",
                        "on-error-container": "#93000a",
                        "primary-fixed": "#ffdad6",
                        "surface-container-high": "#e9e8e8",
                        "on-tertiary": "#ffffff",
                        "surface": "#faf9f9",
                        "tertiary-fixed-dim": "#71d3f6",
                        "inverse-primary": "#ffb4ab",
                        "secondary-container": "#e5e2e1",
                        "on-surface-variant": "#5c403c",
                        "on-primary-container": "#fffbff",
                        "on-error": "#ffffff",
                        "secondary-fixed-dim": "#c9c6c5",
                        "on-primary-fixed": "#410002",
                        "primary-fixed-dim": "#ffb4ab",
                        "on-tertiary-container": "#fafdff",
                        "on-secondary-fixed": "#1c1b1b",
                        "secondary": "#5f5e5e",
                        "tertiary-container": "#007f9d",
                        "surface-container": "#efeeed",
                        "on-primary": "#ffffff",
                        "surface-variant": "#e3e2e2",
                        "primary-container": "#e0292a",
                        "on-tertiary-fixed": "#001f28",
                        "surface-dim": "#dadada",
                        "error": "#ba1a1a",
                        "inverse-surface": "#2f3131",
                        "error-container": "#ffdad6",
                        "surface-tint": "#bf0716",
                        "primary": "#bb0114",
                        "on-primary-fixed-variant": "#93000d",
                        "on-tertiary-fixed-variant": "#004d61",
                        "on-background": "#1a1c1c",
                        "outline": "#916f6b",
                        "inverse-on-surface": "#f1f0f0"
                    },
                    "borderRadius": {
                        "DEFAULT": "0.25rem",
                        "lg": "0.5rem",
                        "xl": "0.75rem",
                        "full": "9999px"
                    },
                    "spacing": {
                        "sp-sm": "16px",
                        "sp-2xl": "128px",
                        "sp-xs": "8px",
                        "sp-xl": "96px",
                        "sp-lg": "64px",
                        "base": "8px",
                        "sp-md": "32px"
                    },
                    "fontFamily": {
                        "h2": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "h2-mobile": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "hero-mobile": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "h1": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "body": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "h1-mobile": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "button": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "hero": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"],
                        "eyebrow": ["Bahnschrift", "Bahnschrift Regular", "sans-serif"]
                    },
                    "fontSize": {
                        "h2": ["44px", { "lineHeight": "1.3", "fontWeight": "300" }],
                        "h2-mobile": ["28px", { "lineHeight": "1.3", "fontWeight": "300" }],
                        "hero-mobile": ["48px", { "lineHeight": "1.1", "fontWeight": "300" }],
                        "h1": ["64px", { "lineHeight": "1.2", "fontWeight": "600" }],
                        "body": ["16px", { "lineHeight": "1.7", "fontWeight": "400" }],
                        "h1-mobile": ["36px", { "lineHeight": "1.2", "fontWeight": "600" }],
                        "button": ["12px", { "lineHeight": "1", "letterSpacing": "0.1em", "fontWeight": "500" }],
                        "hero": ["88px", { "lineHeight": "1.1", "letterSpacing": "-0.02em", "fontWeight": "300" }],
                        "eyebrow": ["11px", { "lineHeight": "1", "letterSpacing": "0.12em", "fontWeight": "500" }]
          }
        }
      }
    }, {
  content: ["index.html", "de/index.html", "assets/js/*.js"],
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
});
