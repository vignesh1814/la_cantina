// Tailwind v4 is handled via the @tailwindcss/vite plugin in vite.config.ts.
// PostCSS only needs autoprefixer for vendor prefixes.
export default {
  plugins: {
    autoprefixer: {},
  },
}
