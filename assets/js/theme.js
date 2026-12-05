/* ==========================================================================
   GreenSol Services: Tailwind theme
   Loaded in <head> right after the Tailwind CDN script on every page.
   Brand: deep navy #0B1F3A · solar green #16A34A · sun accent #F59E0B
   ========================================================================== */
// Guard: if the Tailwind CDN fails to load, don't throw (keeps the page usable)
window.tailwind = window.tailwind || {};
tailwind.config = {
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F2F6FB', 100: '#E4ECF6', 200: '#C9D7EA', 300: '#A0B7D7', 400: '#6C8DBD',
          500: '#476A9E', 600: '#33527F', 700: '#234068', 800: '#16304F', 900: '#0B1F3A', 950: '#06142A',
        },
        brand: {
          50: '#F0FDF4', 100: '#DCFCE7', 200: '#BBF7D0', 300: '#86EFAC', 400: '#4ADE80',
          500: '#22C55E', 600: '#16A34A', 700: '#15803D', 800: '#166534', 900: '#14532D', 950: '#052E16',
        },
        sun: {
          50: '#FFFBEB', 100: '#FEF3C7', 200: '#FDE68A', 300: '#FCD34D', 400: '#FBBF24',
          500: '#F59E0B', 600: '#D97706', 700: '#B45309', 800: '#92400E',
        },
        mist: '#F6F8FB',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(11,31,58,.04), 0 8px 24px -10px rgba(11,31,58,.10)',
        lift: '0 2px 6px rgba(11,31,58,.05), 0 28px 56px -20px rgba(11,31,58,.25)',
      },
      borderRadius: { '4xl': '2rem' },
    },
  },
};

/* Scripts are running: CSS may now hide content that JS will animate in.
   Without JavaScript nothing is hidden (see .js rules in styles.css). */
document.documentElement.classList.add('js');

/* Safety net: always reveal the page, even if a script fails to load.
   If the main script never started, drop the .js class so scroll-reveal
   content isn't left invisible. */
setTimeout(function () {
  if (!window.GS) document.documentElement.classList.remove('js');
  if (document.body) document.body.classList.add('is-ready');
}, 2500);
