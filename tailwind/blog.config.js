// Tailwind config for the blog pages, copied from the page's former inline
// tailwind.config (Play CDN). Built by tailwind/build.sh into assets/css/tw-blog.css.
module.exports = Object.assign({
            theme: {
                extend: {
                    colors: {
                        primary: '#bb0114',
                        'primary-hover': '#900110',
                        'surface-container-lowest': '#ffffff',
                        'surface-container-low': '#fbf8f8',
                        'surface-container': '#f5f3f2',
                        'surface-container-high': '#eceae9',
                        'surface-container-highest': '#e3e1e0',
                        'on-surface': '#1b1b1c',
                        'on-surface-variant': '#5e5e62',
                        'on-background': '#111213',
                        background: '#ffffff',
                        'outline-variant': '#d6d4d4',
                        secondary: '#5e5e62',
                        gold: '#C9A84C',
                    },
                    fontFamily: {
                        headline: ['Bahnschrift', 'Arial', 'sans-serif'],
                        body: ['Bahnschrift', 'Arial', 'sans-serif'],
                        eyebrow: ['Bahnschrift', 'Arial', 'sans-serif'],
                        button: ['Bahnschrift', 'Arial', 'sans-serif'],
                    },
                    fontSize: {
                        'hero': ['72px', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '300' }],
                        'h1': ['56px', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '300' }],
                        'h2': ['36px', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '300' }],
                        'h3': ['24px', { lineHeight: '1.3', fontWeight: '400' }],
                        'hero-mobile': ['40px', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '300' }],
                        'h1-mobile': ['32px', { lineHeight: '1.15', letterSpacing: '-0.01em', fontWeight: '300' }],
                        'h2-mobile': ['24px', { lineHeight: '1.25', fontWeight: '300' }],
                        'body': ['14px', { lineHeight: '1.7', fontWeight: '400' }],
                        'body-large': ['17px', { lineHeight: '1.75', fontWeight: '300' }],
                        'eyebrow': ['10px', { lineHeight: '1.2', letterSpacing: '0.18em', fontWeight: '600' }],
                        'button': ['11px', { lineHeight: '1', letterSpacing: '0.14em', fontWeight: '600' }],
                    },
                    spacing: {
                        'sp-sm': '12px',
                        'sp-md': '24px',
                        'sp-lg': '48px',
                        'sp-xl': '80px',
                        'sp-2xl': '120px',
                    },
                }
            }
        }, {
  content: ["blog/**/*.html", "blog/**/*.js", "blog-src/template/*.html", "blog-src/template/de/*.html", "de/blog/**/*.html", "de/blog/**/*.js", "blog-src/build.js", "blog-src/articles/**/*", "assets/js/*.js"],
  plugins: [],
});
