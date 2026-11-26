// Tailwind CSS v4 via PostCSS — the setup documented by Next.js (01-getting-started/11-css.md).
// Replaces the custom Turbopack CSS loader, which didn't pick up edits to globals.css until a restart.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
