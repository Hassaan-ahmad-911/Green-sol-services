/* ==========================================================================
   GreenSol Services: shared site script (loaded on every page)
   --------------------------------------------------------------------------
   1. Helpers            6. Footer, WhatsApp button, CTA band
   2. Icons              7. Shared sections (stats, pricing, testimonials, FAQ)
   3. Images             8. Behaviors (reveal, counters, accordion, carousel…)
   4. Data binding       9. Booking modal & toasts
   5. Logo & header     10. Init + public API (window.GS)
   All text and numbers come from assets/js/data.js (window.GS_DATA).
   ========================================================================== */
(function () {
  'use strict';

  const D = window.GS_DATA;
  const C = D.company;
  const page = document.body.dataset.page || '';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. HELPERS
     ------------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* Prices are Pakistani rupees, formatted the Pakistani way: Rs 15,000 */
  const money = (n, decimals = 0) => {
    const v = Number(n) || 0;
    return (v < 0 ? '−' : '') + 'Rs ' + Math.abs(v).toLocaleString('en-PK', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };
  const number = (n, decimals = 0) =>
    Number(n).toLocaleString('en-PK', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
  const isPhone = (v) => String(v).replace(/\D/g, '').length >= 10;

  const store = {
    get(key, fallback = null) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ } },
    remove(key) { try { localStorage.removeItem(key); } catch (e) { /* storage unavailable */ } },
  };

  const waLink = (text = C.whatsappText) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`;
  const fullAddress = () => `${C.address.street}, ${C.address.area}, ${C.address.city}, ${C.address.country}`;

  /** Animate a number inside an element (used by calculators). */
  function tween(el, to, format = (v) => v, duration = 450) {
    if (!el) return;
    const from = typeof el._tweenValue === 'number' ? el._tweenValue : to;
    el._tweenValue = to;
    cancelAnimationFrame(el._tweenRaf);
    if (reducedMotion || from === to) { el.textContent = format(to); return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(from + (to - from) * eased);
      if (p < 1) el._tweenRaf = requestAnimationFrame(step);
    };
    el._tweenRaf = requestAnimationFrame(step);
  }

  /** Paint the filled part of a range slider. */
  function setRangeFill(input) {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const pct = ((Number(input.value) - min) / (max - min)) * 100;
    input.style.setProperty('--fill', pct + '%');
  }

  /** Show or clear an inline error on a form field (.field wrapper). */
  function setFieldError(input, message) {
    const field = input.closest('.field');
    const invalid = Boolean(message);
    input.classList.toggle('is-invalid', invalid);
    input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    if (!field) return;
    field.classList.toggle('has-error', invalid);
    const err = $('.field-error', field);
    if (!err) return;
    if (!err.id) err.id = (input.id || input.name || 'field') + '-error';
    if (invalid) {
      err.textContent = message;
      input.setAttribute('aria-describedby', err.id);
    } else {
      input.removeAttribute('aria-describedby');
    }
  }

  /** Keep keyboard focus inside an open dialog. */
  function trapFocus(e, container) {
    if (e.key !== 'Tab') return;
    const focusables = $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', container)
      .filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /** Lock page scrolling behind menus/modals (works on iOS Safari too). */
  let lockDepth = 0;
  let lockTop = 0;
  function lockScroll() {
    if (lockDepth++ > 0) return;
    lockTop = window.scrollY;
    Object.assign(document.body.style, { position: 'fixed', top: `-${lockTop}px`, left: '0', right: '0', width: '100%' });
  }
  function unlockScroll() {
    if (!lockDepth || --lockDepth > 0) return;
    Object.assign(document.body.style, { position: '', top: '', left: '', right: '', width: '' });
    window.scrollTo({ top: lockTop, left: 0, behavior: 'instant' });
  }

  /* ------------------------------------------------------------------------
     2. ICONS: Lucide-style line icons (ISC license) + a few brand marks.
        JS:   GS.icon('sun', 'h-5 w-5')
        HTML: <i data-icon="sun" class="h-5 w-5"></i>
     ------------------------------------------------------------------------ */
  const ICONS = {
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'x-circle': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    'cloud-sun': '<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    'file-check': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m9 15 2 2 4-4"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    stamp: '<path d="M5 22h14"/><path d="M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z"/><path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.66 0-3 1-3 3s1 2 1 3.5V13"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    presentation: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
    'trending-up': '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    'calendar-check': '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    'badge-check': '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    'clipboard-check': '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    banknote: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    'cloud-upload': '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
    dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    building: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    battery: '<rect width="16" height="10" x="2" y="7" rx="2"/><path d="M22 11v2"/><path d="M6 11v2"/><path d="M10 11v2"/>',
    'credit-card': '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
    headset: '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    'message-square': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    unlock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    compass: '<path d="m12.99 6.74 1.93 3.44"/><path d="M19.136 12a10 10 0 0 1-14.271 0"/><path d="m21 21-2.16-3.84"/><path d="m3 21 8.02-14.26"/><circle cx="12" cy="5" r="2"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    'hard-hat': '<path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M14 6a6 6 0 0 1 6 6v3"/><path d="M4 15v-3a6 6 0 0 1 6-6"/><rect x="2" y="15" width="20" height="4" rx="1"/>',
    paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    sparkles: '<path d="M12 3l1.8 5.2a2 2 0 0 0 1.2 1.2L20.2 11l-5.2 1.8a2 2 0 0 0-1.2 1.2L12 19.2l-1.8-5.2a2 2 0 0 0-1.2-1.2L3.8 11 9 9.4a2 2 0 0 0 1.2-1.2z"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
    youtube: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
    /* Filled icons */
    'x-social': '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',
    whatsapp: '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>',
    'star-fill': '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    quote: '<path d="M10 7H8.5C6 7 4 9 4 11.5V18h6v-6H7c0-1.7 1.3-3 3-3V7zm10 0h-1.5C16 7 14 9 14 11.5V18h6v-6h-3c0-1.7 1.3-3 3-3V7z"/>',
  };
  const FILLED = new Set(['x-social', 'whatsapp', 'star-fill', 'quote']);

  function icon(name, cls = 'h-5 w-5', label = '') {
    const body = ICONS[name] || ICONS.info;
    const filled = FILLED.has(name);
    const a11y = label ? `role="img" aria-label="${escapeHtml(label)}"` : 'aria-hidden="true"';
    return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="${filled ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${a11y} focusable="false">${body}</svg>`;
  }

  function hydrateIcons(root) {
    $$('i[data-icon]', root).forEach((el) => {
      const tpl = document.createElement('template');
      tpl.innerHTML = icon(el.dataset.icon, el.getAttribute('class') || 'h-5 w-5', el.getAttribute('aria-label') || '');
      el.replaceWith(tpl.content.firstChild);
    });
  }

  /* ------------------------------------------------------------------------
     3. IMAGES: Unsplash URLs built from IDs in data.js
        <img data-img="hero" data-w="1400" data-h="1100" data-srcset alt="…">
     ------------------------------------------------------------------------ */
  function imgUrl(id, w = 1200, h = 0, extra = '', q = 75) {
    return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=${q}${extra ? `&${extra}` : ''}`;
  }

  function bindImages(root) {
    $$('img[data-img]', root).forEach((el) => {
      const id = D.images[el.dataset.img] || el.dataset.img;
      const w = Number(el.dataset.w) || 1200;
      const h = Number(el.dataset.h) || 0;
      const q = Number(el.dataset.q) || 75;
      const extra = el.dataset.crop ? `crop=${el.dataset.crop}` : '';
      if (el.hasAttribute('data-srcset')) {
        el.srcset = [0.5, 0.75, 1]
          .map((f) => { const ww = Math.round(w * f); return `${imgUrl(id, ww, h ? Math.round(h * f) : 0, extra, q)} ${ww}w`; })
          .join(', ');
      }
      el.src = imgUrl(id, w, h, extra, q);
      el.removeAttribute('data-img');
    });
  }

  const FALLBACK_IMG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B1F3A"/><stop offset="1" stop-color="#16304F"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="400" cy="290" r="44" fill="#F59E0B"/><path d="M330 380h140" stroke="#16A34A" stroke-width="10" stroke-linecap="round"/></svg>'
  );

  function markLoaded(img) { img.classList.add('is-loaded'); }

  /* ------------------------------------------------------------------------
     4. DATA BINDING: fill contact details from data.js
        data-bind="company.email"  → text
        data-link="email|phone|whatsapp|map" → href
     ------------------------------------------------------------------------ */
  const LINKS = {
    email: () => `mailto:${C.email}`,
    phone: () => `tel:${C.phoneHref}`,
    whatsapp: () => waLink(),
    map: () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress())}`,
  };

  function bindData(root) {
    $$('[data-bind]', root).forEach((el) => {
      const value = el.dataset.bind.split('.').reduce((o, k) => (o == null ? o : o[k]), D);
      if (value != null) el.textContent = value;
    });
    $$('[data-link]', root).forEach((el) => {
      const make = LINKS[el.dataset.link];
      if (!make) return;
      el.href = make();
      if (el.dataset.link === 'whatsapp' || el.dataset.link === 'map') { el.target = '_blank'; el.rel = 'noopener'; }
    });
  }

  /* ------------------------------------------------------------------------
     5. LOGO & HEADER
     ------------------------------------------------------------------------ */
  function logoMark(cls = 'h-9 w-9') {
    return `<svg class="${cls} shrink-0" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="11" fill="#0B1F3A"/>
      <g stroke="#F59E0B" stroke-width="2" stroke-linecap="round"><path d="M27 5.6v2.1"/><path d="m33.1 8.2-1.5 1.5"/><path d="M35.4 14h-2.1"/><path d="m20.9 8.2 1.5 1.5"/></g>
      <circle cx="27" cy="14" r="4.6" fill="#F59E0B"/>
      <path d="M8.5 31.5C8.5 22.5 15 17 25.5 17.5 26 27 19.5 32 8.5 31.5Z" fill="#16A34A"/>
      <path d="M9 31c3.4-4.6 7.6-8.2 12.6-10.4" stroke="#0B1F3A" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  function logo(dark = false) {
    // Slightly smaller on phones; identical from 640px up
    const mark = dark ? 'h-8 w-8 rounded-[11px] ring-1 ring-white/15 sm:h-9 sm:w-9' : 'h-8 w-8 sm:h-9 sm:w-9';
    return `<span class="flex items-center gap-2 sm:gap-2.5">${logoMark(mark)}<span class="font-display text-[1.2rem] font-extrabold tracking-tight sm:text-[1.35rem] ${dark ? 'text-white' : 'text-navy-900'}">Green<span class="${dark ? 'text-brand-400' : 'text-brand-600'}">Sol</span></span></span>`;
  }

  const NAV = [
    { id: 'pricing', label: 'Pricing', href: 'pricing.html' },
    { id: 'about', label: 'About', href: 'about.html' },
    { id: 'faq', label: 'FAQ', href: 'faq.html' },
    { id: 'contact', label: 'Contact', href: 'contact.html' },
  ];

  function renderHeader() {
    const mount = $('#site-header');
    if (!mount) return;
    const svc = D.services;
    const promoClosed = store.get('gs_promo_closed') === true;
    const active = (id) => (page === id ? 'is-active" aria-current="page' : '');

    const html = `
      <div id="top" aria-hidden="true"></div>
      <div id="site-top" class="site-top sticky top-0 z-50">
      ${promoClosed ? '' : `
      <div id="promo-bar" class="relative bg-navy-900 text-white">
        <div class="mx-auto flex max-w-7xl items-center justify-center gap-3 px-12 py-2 text-[13px] sm:py-2.5 sm:text-sm">
          <span class="hidden rounded-full bg-sun-500 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-navy-950 sm:inline">Offer</span>
          <p class="truncate text-center text-white/85 sm:overflow-visible sm:whitespace-normal"><span class="font-semibold text-white"><span class="sm:hidden">${C.promoShort}</span><span class="hidden sm:inline">${C.promo}</span></span>
            <a href="quote.html?offer=first-free" class="hit ml-1 inline-flex items-center gap-1 font-semibold text-brand-300 underline-offset-4 hover:underline">Claim it ${icon('arrow-right', 'h-3.5 w-3.5')}</a></p>
        </div>
        <button type="button" data-promo-close class="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white lg:right-1.5 lg:h-10 lg:w-10" aria-label="Dismiss offer">${icon('x', 'h-4 w-4')}</button>
      </div>`}

      <header class="site-header relative border-b border-transparent bg-white/80 backdrop-blur-md max-lg:bg-white/95 max-lg:backdrop-blur-none">
        <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 min-[360px]:px-5 sm:gap-4 sm:px-6 lg:h-[72px] lg:px-8">
          <a href="index.html" class="hit shrink-0 rounded-lg" aria-label="${C.name}, home">${logo()}</a>

          <nav class="hidden items-center gap-1 lg:flex" aria-label="Main">
            <div class="relative" data-mega>
              <button type="button" class="nav-link ${page === 'services' ? 'is-active' : ''}" aria-expanded="false" aria-controls="mega-services" data-mega-trigger>
                Services ${icon('chevron-down', 'mega-chevron h-4 w-4')}
              </button>
              <div id="mega-services" class="mega absolute left-1/2 top-full w-[800px] max-w-[calc(100vw-2rem)] pt-3">
                <div class="grid grid-cols-[1fr_240px] gap-2 rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-lift">
                  <div class="grid grid-cols-2 gap-1 p-1">
                    ${svc.map((s) => `
                    <a href="services.html#${s.id}" class="group flex gap-3.5 rounded-xl p-3 transition-colors hover:bg-slate-50">
                      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-brand-700 group-hover:text-white">${icon(s.icon, 'h-5 w-5')}</span>
                      <span><span class="block text-sm font-semibold text-navy-900">${s.title}</span><span class="mt-0.5 block text-[13px] leading-snug text-slate-500">${s.menuLine}</span></span>
                    </a>`).join('')}
                    <a href="services.html" class="col-span-2 mt-1 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-navy-900 transition hover:bg-slate-100">View all services ${icon('arrow-right', 'h-4 w-4')}</a>
                  </div>
                  <div class="relative isolate overflow-hidden rounded-xl bg-navy-900 p-5 text-white">
                    <img data-img="megaMenu" data-w="480" data-h="640" data-q="60" alt="" loading="lazy" decoding="async" class="absolute inset-0 -z-10 h-full w-full object-cover opacity-50">
                    <div class="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-900/70 to-navy-900/10"></div>
                    <div class="flex h-full flex-col justify-end">
                      <span class="w-fit rounded-full bg-sun-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-navy-950">New clients</span>
                      <p class="mt-3 font-display text-lg font-bold leading-snug">Your first plan set is on us.</p>
                      <a href="quote.html?offer=first-free" class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 transition hover:text-brand-200">Claim free plan set ${icon('arrow-right', 'h-4 w-4')}</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            ${NAV.map((n) => `<a href="${n.href}" class="nav-link ${active(n.id)}">${n.label}</a>`).join('')}
          </nav>

          <div class="flex items-center gap-1.5 sm:gap-2">
            <a href="login.html" class="touch-target hidden items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-slate-100 md:inline-flex">${icon('user', 'h-4 w-4')} Client Login</a>
            <a href="quote.html" class="btn btn-primary btn-sm max-[359px]:px-3"><span class="sm:hidden">Free Quote</span><span class="hidden sm:inline">Get a Free Quote</span></a>
            <button type="button" class="grid h-11 w-11 place-items-center rounded-xl text-navy-900 transition hover:bg-slate-100 lg:hidden" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu" data-menu-open>${icon('menu', 'h-6 w-6')}</button>
          </div>
        </div>
      </header>
      </div>

      <div class="menu-overlay fixed inset-0 z-[60] bg-navy-950/40 backdrop-blur-sm" data-menu-overlay hidden></div>
      <div id="mobile-menu" class="mobile-menu fixed inset-y-0 right-0 z-[70] flex w-full max-w-sm flex-col bg-white shadow-2xl" role="dialog" aria-modal="true" aria-label="Menu" hidden>
        <div class="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-4 min-[360px]:px-5">
          <a href="index.html" class="hit" aria-label="${C.name}, home">${logo()}</a>
          <button type="button" class="grid h-11 w-11 place-items-center rounded-xl text-navy-900 hover:bg-slate-100" aria-label="Close menu" data-menu-close>${icon('x', 'h-6 w-6')}</button>
        </div>
        <nav class="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
          <a href="index.html" class="m-link ${page === 'home' ? 'is-active' : ''}">Home</a>
          <div>
            <button type="button" class="m-link justify-between ${page === 'services' ? 'is-active' : ''}" aria-expanded="false" aria-controls="m-services" data-m-acc>Services ${icon('chevron-down', 'h-5 w-5 transition-transform')}</button>
            <div id="m-services" class="collapsible" data-m-panel>
              <div>
                <div class="space-y-1 py-1 pl-3">
                  ${svc.map((s) => `<a href="services.html#${s.id}" class="flex min-h-[48px] items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium text-slate-700 hover:bg-slate-50"><span class="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-700">${icon(s.icon, 'h-4 w-4')}</span>${s.title}</a>`).join('')}
                  <a href="services.html" class="flex min-h-[44px] items-center gap-2 px-3 text-sm font-semibold text-brand-700">All services ${icon('arrow-right', 'h-4 w-4')}</a>
                </div>
              </div>
            </div>
          </div>
          ${NAV.map((n) => `<a href="${n.href}" class="m-link ${page === n.id ? 'is-active' : ''}">${n.label}</a>`).join('')}
          <a href="login.html" class="m-link">${icon('user', 'h-5 w-5 text-slate-400')} Client Login</a>
        </nav>
        <div class="shrink-0 space-y-3 border-t border-slate-100 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <a href="quote.html" class="btn btn-primary btn-lg w-full">Get a Free Quote ${icon('arrow-right', 'arrow h-5 w-5')}</a>
          <button type="button" class="btn btn-secondary btn-lg w-full" data-book-call>${icon('calendar', 'h-5 w-5')} Book a Call</button>
          <div class="flex items-center justify-center gap-5 pt-1 text-sm font-medium text-slate-500">
            <a data-link="phone" class="inline-flex min-h-[44px] items-center gap-1.5 hover:text-navy-900">${icon('phone', 'h-4 w-4')} Call</a>
            <a data-link="whatsapp" class="inline-flex min-h-[44px] items-center gap-1.5 hover:text-navy-900">${icon('whatsapp', 'h-4 w-4')} WhatsApp</a>
            <a data-link="email" class="inline-flex min-h-[44px] items-center gap-1.5 hover:text-navy-900">${icon('mail', 'h-4 w-4')} Email</a>
          </div>
        </div>
      </div>`;

    mount.insertAdjacentHTML('beforebegin', html);
    mount.remove();
  }

  function initHeader() {
    const header = $('.site-header');
    if (!header) return;
    const bar = $('#site-top') || header;

    // White background + soft shadow once the page scrolls (the bar stays put)
    let ticking = false;
    const onScroll = () => {
      const on = window.scrollY > 8;
      header.classList.toggle('is-scrolled', on);
      bar.classList.toggle('is-scrolled', on);
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    // Publish the sticky bar's height (banner + header) as --top-h, so
    // anchor targets and other sticky elements sit just below it.
    const setTopH = () => document.documentElement.style.setProperty('--top-h', `${Math.round(bar.getBoundingClientRect().height)}px`);
    setTopH();
    if ('ResizeObserver' in window) new ResizeObserver(setTopH).observe(bar);
    else window.addEventListener('resize', setTopH);

    // Services mega menu: hover on desktop, click/keyboard everywhere
    $$('[data-mega]').forEach((wrap) => {
      const btn = $('[data-mega-trigger]', wrap);
      const panel = $('.mega', wrap);
      let timer = null;
      let openedAt = 0;
      const open = () => {
        clearTimeout(timer);
        if (!wrap.classList.contains('is-open')) openedAt = Date.now();
        wrap.classList.add('is-open'); panel.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true');
      };
      const close = () => { clearTimeout(timer); wrap.classList.remove('is-open'); panel.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
      if (window.matchMedia('(hover: hover)').matches) {
        wrap.addEventListener('mouseenter', open);
        wrap.addEventListener('mouseleave', () => { timer = setTimeout(close, 180); });
      }
      btn.addEventListener('click', () => {
        if (!wrap.classList.contains('is-open')) open();
        else if (Date.now() - openedAt > 400) close();
      });
      wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); btn.focus(); } });
      wrap.addEventListener('focusout', (e) => { if (!wrap.contains(e.relatedTarget)) close(); });
      document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) close(); });
    });

    initMobileMenu();
  }

  const mobileMenu = { open: () => {}, close: () => {}, isOpen: () => false };

  function initMobileMenu() {
    const menu = $('#mobile-menu');
    const overlay = $('[data-menu-overlay]');
    const openBtn = $('[data-menu-open]');
    if (!menu || !overlay || !openBtn) return;
    let lastFocus = null;

    const open = () => {
      if (!menu.hidden) return;
      lastFocus = document.activeElement;
      menu.hidden = false; overlay.hidden = false;
      void menu.offsetWidth; // let the browser register the start state
      menu.classList.add('is-open'); overlay.classList.add('is-open');
      lockScroll();
      openBtn.setAttribute('aria-expanded', 'true');
      setTimeout(() => { const c = $('[data-menu-close]', menu); if (c) c.focus(); }, 60);
    };
    const close = (restoreFocus = true) => {
      if (menu.hidden || !menu.classList.contains('is-open')) return;
      menu.classList.remove('is-open'); overlay.classList.remove('is-open');
      unlockScroll();
      openBtn.setAttribute('aria-expanded', 'false');
      setTimeout(() => { menu.hidden = true; overlay.hidden = true; }, 340);
      if (restoreFocus && lastFocus) lastFocus.focus();
    };

    Object.assign(mobileMenu, { open, close, isOpen: () => !menu.hidden });
    openBtn.addEventListener('click', open);
    overlay.addEventListener('click', () => close());
    $$('[data-menu-close]', menu).forEach((b) => b.addEventListener('click', () => close()));
    menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); trapFocus(e, menu); });
    $$('a', menu).forEach((a) => a.addEventListener('click', () => close(false)));

    const accBtn = $('[data-m-acc]', menu);
    const accPanel = $('[data-m-panel]', menu);
    if (accBtn && accPanel) {
      accPanel.firstElementChild.inert = true;
      accBtn.addEventListener('click', () => {
        const isOpen = accPanel.classList.toggle('is-open');
        accBtn.setAttribute('aria-expanded', String(isOpen));
        accPanel.firstElementChild.inert = !isOpen;
        const chev = $('svg', accBtn);
        if (chev) chev.style.transform = isOpen ? 'rotate(180deg)' : '';
      });
    }
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) close(false); });
  }

  /* ------------------------------------------------------------------------
     6. FOOTER, WHATSAPP BUTTON, CTA BAND
     ------------------------------------------------------------------------ */
  function renderFooter() {
    const mount = $('#site-footer');
    if (!mount) return;
    const a = C.address;
    const socials = [
      ['linkedin', 'LinkedIn', C.social.linkedin], ['facebook', 'Facebook', C.social.facebook],
      ['instagram', 'Instagram', C.social.instagram], ['x-social', 'X', C.social.x], ['youtube', 'YouTube', C.social.youtube],
    ];
    const socialLinks = socials.map(([ic, label, href]) => `<a href="${href}" target="_blank" rel="noopener" aria-label="${C.shortName} on ${label}" class="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white">${icon(ic, 'h-[18px] w-[18px]')}</a>`).join('');
    // 44px tall links on phones (tap targets), original 32px from 640px up
    const link = (href, text) => `<li><a href="${href}" class="touch-target inline-flex min-h-[44px] min-w-[44px] items-center py-2 transition hover:text-white sm:min-h-[32px] sm:min-w-0 sm:py-0">${text}</a></li>`;

    mount.insertAdjacentHTML('beforebegin', `
      <footer class="relative isolate overflow-hidden bg-navy-950 text-slate-400" aria-labelledby="footer-heading">
        <h2 id="footer-heading" class="sr-only">Footer</h2>
        <div class="pointer-events-none absolute -top-48 left-1/2 -z-10 h-96 w-[64rem] -translate-x-1/2 rounded-full bg-brand-600/10 blur-3xl"></div>
        <div class="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div class="grid gap-6 border-b border-white/10 py-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p class="font-display text-2xl font-bold text-white">Net metering tips & NEPRA updates, monthly.</p>
              <p class="mt-2">One short email. Unsubscribe anytime.</p>
            </div>
            <form class="flex flex-col gap-3 sm:flex-row" data-newsletter novalidate>
              <div class="field flex-1">
                <label for="newsletter-email" class="sr-only">Email address</label>
                <input id="newsletter-email" name="email" type="email" autocomplete="email" placeholder="you@company.com" class="input input-dark">
                <p class="field-error field-error-light"></p>
              </div>
              <button class="btn btn-primary" type="submit">Subscribe</button>
            </form>
          </div>

          <div class="grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:grid-cols-3 sm:gap-10 sm:py-14 lg:grid-cols-12">
            <div class="col-span-2 sm:col-span-3 lg:col-span-4">
              <a href="index.html" class="hit inline-block rounded-lg" aria-label="${C.name}, home">${logo(true)}</a>
              <p class="mt-5 max-w-xs leading-relaxed">${C.tagline}</p>
              <ul class="mt-6 space-y-1 text-sm sm:space-y-3">
                <li><a data-link="phone" class="touch-target inline-flex min-h-[44px] items-center gap-3 transition hover:text-white sm:min-h-0">${icon('phone', 'h-4 w-4 shrink-0 text-brand-400')}${C.phone}</a></li>
                <li><a data-link="email" class="touch-target break-anywhere inline-flex min-h-[44px] min-w-0 items-center gap-3 transition hover:text-white sm:min-h-0">${icon('mail', 'h-4 w-4 shrink-0 text-brand-400')}<span class="min-w-0">${C.email}</span></a></li>
                <li class="flex items-start gap-3">${icon('map-pin', 'mt-0.5 h-4 w-4 shrink-0 text-brand-400')}<span>${a.street}<br>${a.area}, ${a.city}, ${a.country}</span></li>
                <li class="flex items-center gap-3">${icon('clock', 'h-4 w-4 text-brand-400')}${C.hours.label}</li>
              </ul>
              <div class="mt-6 hidden flex-wrap gap-2 sm:flex lg:hidden">${socialLinks}</div>
            </div>
            <div class="lg:col-span-3">
              <h3 class="text-sm font-semibold uppercase tracking-wider text-white">Services</h3>
              <ul class="mt-3 text-[15px] sm:mt-4 sm:space-y-2.5">${D.services.map((s) => link(`services.html#${s.id}`, s.title)).join('')}</ul>
            </div>
            <div class="lg:col-span-2">
              <h3 class="text-sm font-semibold uppercase tracking-wider text-white">Company</h3>
              <ul class="mt-3 text-[15px] sm:mt-4 sm:space-y-2.5">
                ${link('about.html', 'About us')}${link('pricing.html', 'Pricing')}${link('contact.html', 'Contact')}${link('login.html', 'Client portal')}${link('quote.html', 'Get a quote')}
              </ul>
            </div>
            <div class="col-span-2 sm:col-span-1 lg:col-span-3">
              <h3 class="text-sm font-semibold uppercase tracking-wider text-white">Resources</h3>
              <ul class="mt-3 grid grid-cols-2 gap-x-6 text-[15px] sm:mt-4 sm:block sm:space-y-2.5">
                ${link('pricing.html#calculator', 'Cost calculator')}${link('index.html#check-area', 'Check your area')}${link('index.html#savings', 'Solar savings calculator')}${link('faq.html', 'FAQ')}
                <li><button type="button" class="touch-target inline-flex min-h-[44px] min-w-[44px] items-center py-2 transition hover:text-white sm:min-h-[32px] sm:min-w-0 sm:py-0" data-book-call>Book a call</button></li>
              </ul>
              <div class="mt-6 flex flex-wrap gap-2 sm:hidden lg:flex">${socialLinks}</div>
            </div>
          </div>

          <p class="flex items-start gap-2.5 border-t border-white/10 py-6 text-sm leading-relaxed">${icon('map', 'mt-0.5 h-4 w-4 shrink-0 text-brand-400')}<span><span class="font-semibold text-white">${C.serviceArea}:</span> ${C.cities.join(', ')} and more.</span></p>
          <div class="footer-bottom flex flex-col gap-4 border-t border-white/10 py-7 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p>© <span data-year></span> ${C.name}. All rights reserved.</p>
            <div class="flex flex-wrap gap-x-6 gap-y-0 sm:gap-y-2">
              <a href="legal.html#privacy" class="touch-target inline-flex min-h-[44px] items-center transition hover:text-white sm:min-h-0">Privacy Policy</a>
              <a href="legal.html#terms" class="touch-target inline-flex min-h-[44px] items-center transition hover:text-white sm:min-h-0">Terms of Service</a>
              <a href="#top" class="touch-target inline-flex min-h-[44px] items-center gap-1 transition hover:text-white sm:min-h-0">Back to top ${icon('arrow-up', 'h-3.5 w-3.5')}</a>
            </div>
          </div>
        </div>
      </footer>`);
    mount.remove();
  }

  function renderFab() {
    if (document.body.hasAttribute('data-no-fab')) return;
    document.body.insertAdjacentHTML('beforeend',
      `<a data-link="whatsapp" class="wa-fab" aria-label="Chat with us on WhatsApp">${icon('whatsapp', 'h-7 w-7')}<span class="wa-tip">Chat on WhatsApp</span></a>`);
  }

  /** <div data-cta-band data-title="…" data-text="…"></div> → closing CTA section */
  function renderCtaBands() {
    $$('[data-cta-band]').forEach((el) => {
      const title = el.dataset.title || 'Your next net metering file, approved faster.';
      const text = el.dataset.text || 'Send your first project today. Your first residential design is on us.';
      // Optional data-bg="<image key>": a visible photo under a dark overlay (home page)
      const bg = el.dataset.bg
        ? `<div class="cta-photo absolute -inset-y-[12%] inset-x-0 -z-10" data-parallax="cta">
              <img data-img="${el.dataset.bg}" data-w="1600" data-h="900" data-q="80" data-srcset sizes="(min-width: 1280px) 1216px, 100vw" alt="" loading="lazy" decoding="async" width="1600" height="900" class="img-fade h-full w-full object-cover">
            </div>
            <div class="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/80 via-navy-900/70 to-navy-950/85"></div>`
        : '<img data-img="ctaTexture" data-w="1200" data-h="560" data-q="55" data-srcset sizes="100vw" alt="" loading="lazy" decoding="async" class="absolute inset-0 -z-10 h-full w-full object-cover opacity-[0.16]">';
      el.outerHTML = `
        <section class="px-5 pb-14 sm:px-6 sm:pb-24 lg:px-8 lg:pb-28 ${el.dataset.class || ''}" aria-label="Get started">
          <div class="reveal relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-navy-900 px-5 py-12 text-center sm:px-12 sm:py-20">
            ${bg}
            <div class="cta-glow absolute inset-0 -z-10 ${el.dataset.bg ? 'opacity-60' : ''}"></div>
            <div class="bg-grid-dark absolute inset-0 -z-10 opacity-60"></div>
            <h2 class="mx-auto max-w-3xl font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">${title}</h2>
            <p class="mx-auto mt-5 max-w-xl text-lg text-slate-300">${text}</p>
            <div class="mt-8 flex flex-col justify-center gap-3 sm:mt-10 sm:flex-row">
              <a href="quote.html" class="btn btn-primary btn-lg">Get a Free Quote ${icon('arrow-right', 'arrow h-5 w-5')}</a>
              <button type="button" class="btn btn-outline-light btn-lg" data-book-call>${icon('calendar', 'h-5 w-5')} Book a Call</button>
            </div>
            <ul class="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-300">
              <li class="flex items-center gap-2">${icon('check', 'h-4 w-4 text-brand-400')} 24-hour designs</li>
              <li class="flex items-center gap-2">${icon('check', 'h-4 w-4 text-brand-400')} No minimums</li>
              <li class="flex items-center gap-2">${icon('check', 'h-4 w-4 text-brand-400')} ${D.stats[3].value}+ cities across Pakistan</li>
            </ul>
          </div>
        </section>`;
    });
  }

  /* ------------------------------------------------------------------------
     7. SHARED SECTIONS
     ------------------------------------------------------------------------ */
  function renderStats(el) {
    if (!el) return;
    el.innerHTML = D.stats.map((s, i) => `
      <div class="reveal px-2 text-center max-[359px]:px-0 ${i < D.stats.length - 1 ? 'lg:border-r lg:border-white/10' : ''}">
        <p class="whitespace-nowrap font-display text-[clamp(1.85rem,8.5vw,2.25rem)] font-extrabold leading-tight tracking-tight text-white sm:text-5xl"><span data-counter="${s.value}">${number(s.value)}</span><span class="text-brand-400">${s.suffix}</span></p>
        <p class="mt-2 text-sm font-medium text-slate-300 sm:text-base">${s.label}</p>
      </div>`).join('');
  }

  function pricingCard(p) {
    const pop = Boolean(p.popular);
    const price = p.price == null
      ? `<span class="font-display text-4xl font-extrabold tracking-tight ${pop ? 'text-white' : 'text-navy-900'}">${p.priceLabel}</span>`
      : `<span class="font-display text-5xl font-extrabold tracking-tight ${pop ? 'text-white' : 'text-navy-900'}">${money(p.price)}</span>`;
    return `
      <div class="reveal relative flex flex-col rounded-3xl p-6 sm:p-8 ${pop ? 'bg-navy-900 text-slate-300 shadow-lift ring-1 ring-navy-800 lg:-my-4 lg:py-12' : 'card'}">
        ${p.badge ? `<span class="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-sun-500 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-navy-950 shadow-sm">${p.badge}</span>` : ''}
        <h3 class="font-display text-lg font-bold ${pop ? 'text-white' : 'text-navy-900'}">${p.name}</h3>
        <p class="mt-2 min-h-[3rem] text-base leading-relaxed sm:text-sm sm:leading-relaxed ${pop ? 'text-slate-300' : 'text-slate-600'}">${p.desc}</p>
        <p class="mt-6 flex flex-wrap items-baseline gap-x-2">${price}<span class="text-sm ${pop ? 'text-slate-400' : 'text-slate-500'}">${p.unit}</span></p>
        <ul class="mt-7 flex-1 space-y-3.5 border-t pt-7 text-base sm:text-sm ${pop ? 'border-white/10' : 'border-slate-100'}">
          ${p.features.map((f) => `
          <li class="flex items-start gap-3">
            <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${pop ? 'bg-brand-500/20 text-brand-300' : 'bg-brand-50 text-brand-700'}">${icon('check', 'h-3.5 w-3.5')}</span>
            <span class="${pop ? 'text-slate-200' : 'text-slate-700'}">${f}</span>
          </li>`).join('')}
        </ul>
        <a href="${p.href}" class="btn ${pop ? 'btn-primary' : 'btn-secondary'} mt-8 w-full">${p.cta} ${icon('arrow-right', 'arrow h-4 w-4')}</a>
      </div>`;
  }

  function renderPricingCards(el, ids) {
    if (!el) return;
    const plans = ids ? ids.map((id) => D.pricing.plans.find((p) => p.id === id)).filter(Boolean) : D.pricing.plans;
    el.innerHTML = plans.map(pricingCard).join('');
  }

  function renderTestimonials(el) {
    if (!el) return;
    const T = D.testimonials;
    el.innerHTML = `
      <div class="relative" data-carousel aria-roledescription="carousel" aria-label="What installers say">
        <div class="overflow-hidden rounded-[2rem]">
          <div class="carousel-track flex" data-track>
            ${T.map((t, i) => `
            <figure class="w-full shrink-0 px-0.5" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${T.length}" data-slide>
              <div class="card mx-auto flex h-full max-w-4xl flex-col items-center px-5 py-9 text-center sm:px-14 sm:py-14">
                <span class="text-brand-600/20">${icon('quote', 'h-12 w-12')}</span>
                <div class="mt-3 flex gap-1 text-sun-500" role="img" aria-label="Rated 5 out of 5">${icon('star-fill', 'h-5 w-5').repeat(5)}</div>
                <blockquote class="mt-6 font-display text-xl font-semibold leading-relaxed text-navy-900 sm:text-2xl lg:text-[1.7rem] lg:leading-snug">“${t.quote}”</blockquote>
                <figcaption class="mt-8 flex items-center gap-4 text-left">
                  <img src="${imgUrl(t.photo, 112, 112, 'crop=faces')}" alt="Portrait of ${t.name}" width="56" height="56" decoding="async" class="h-14 w-14 rounded-full object-cover shadow ring-4 ring-white">
                  <div>
                    <p class="flex flex-wrap items-center gap-2 font-semibold text-navy-900">${t.name}<span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Sample</span></p>
                    <p class="text-sm text-slate-500">${t.role}, ${t.company}${t.location ? `, ${t.location}` : ''}</p>
                  </div>
                </figcaption>
              </div>
            </figure>`).join('')}
          </div>
        </div>
        <div class="mt-8 flex items-center justify-center gap-1 sm:gap-3">
          <button type="button" class="carousel-btn" data-prev aria-label="Previous testimonial">${icon('chevron-left', 'h-5 w-5')}</button>
          <div class="flex items-center" data-dots>${T.map((t, i) => `<button type="button" class="carousel-dot" data-dot="${i}" aria-label="Show testimonial ${i + 1}"></button>`).join('')}</div>
          <button type="button" class="carousel-btn" data-next aria-label="Next testimonial">${icon('chevron-right', 'h-5 w-5')}</button>
        </div>
      </div>`;
  }

  let faqUid = 0;
  function faqItem(q, a) {
    const id = `faq-${++faqUid}`;
    return `
      <div class="acc-item">
        <h3>
          <button type="button" id="${id}-btn" class="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:gap-6 sm:px-6" aria-expanded="false" aria-controls="${id}-panel" data-acc-trigger>
            <span class="font-display text-base font-semibold text-navy-900 sm:text-[17px]">${q}</span>
            <span class="acc-icon grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-navy-900">${icon('plus', 'h-4 w-4')}</span>
          </button>
        </h3>
        <div id="${id}-panel" class="acc-panel" role="region" aria-labelledby="${id}-btn" inert>
          <div><p class="px-5 pb-6 leading-relaxed text-slate-600 sm:px-6 sm:pr-16">${a}</p></div>
        </div>
      </div>`;
  }

  function setAccordion(item, open) {
    item.classList.toggle('is-open', open);
    const trigger = $('[data-acc-trigger]', item);
    const panel = $('.acc-panel', item);
    if (trigger) trigger.setAttribute('aria-expanded', String(open));
    if (panel) panel.inert = !open;
  }

  /* ------------------------------------------------------------------------
     8. BEHAVIORS
     ------------------------------------------------------------------------ */
  let revealObserver = null;
  function setupReveal(root) {
    $$('[data-stagger]', root).forEach((group) => {
      Array.from(group.children).forEach((child, i) => {
        if (child.classList.contains('reveal')) child.style.setProperty('--d', `${Math.min(i, 8) * 80}ms`);
      });
    });
    const items = $$('.reveal:not(.is-visible)', root);
    if (reducedMotion || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-visible')); return; }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    }
    items.forEach((el) => revealObserver.observe(el));
  }

  function setupCounters(root) {
    const items = $$('[data-counter]:not([data-counted])', root);
    const run = (el) => {
      el.dataset.counted = '1';
      const target = Number(el.dataset.counter);
      const decimals = Number(el.dataset.decimals || 0);
      if (reducedMotion) { el.textContent = number(target, decimals); return; }
      const t0 = performance.now();
      const duration = 1700;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = number(target * eased, decimals);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (reducedMotion || !('IntersectionObserver' in window)) { items.forEach(run); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); } });
    }, { threshold: 0.5 });
    items.forEach((el) => { el.textContent = '0'; io.observe(el); });
  }

  function initCarousel(root) {
    if (!root || root.dataset.ready) return;
    root.dataset.ready = '1';
    const track = $('[data-track]', root);
    const slides = $$('[data-slide]', root);
    const dots = $$('[data-dot]', root);
    if (!track || slides.length < 2) return;
    let index = 0;
    let timer = null;
    let paused = false;

    const go = (i, byUser) => {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      slides.forEach((s, k) => { const on = k === index; s.setAttribute('aria-hidden', String(!on)); s.inert = !on; });
      dots.forEach((d, k) => { d.classList.toggle('is-active', k === index); d.setAttribute('aria-current', k === index ? 'true' : 'false'); });
      if (byUser) start();
    };
    const start = () => {
      clearInterval(timer);
      if (reducedMotion) return;
      timer = setInterval(() => { if (!paused && !document.hidden) go(index + 1); }, 6500);
    };

    const prev = $('[data-prev]', root);
    const next = $('[data-next]', root);
    if (prev) prev.addEventListener('click', () => go(index - 1, true));
    if (next) next.addEventListener('click', () => go(index + 1, true));
    dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.dot), true)));
    root.addEventListener('mouseenter', () => { paused = true; });
    root.addEventListener('mouseleave', () => { paused = false; });
    root.addEventListener('focusin', () => { paused = true; });
    root.addEventListener('focusout', () => { paused = false; });
    // Touch: pause while a finger is on the carousel, resume a moment after
    let touchTimer = null;
    root.addEventListener('touchstart', () => { clearTimeout(touchTimer); paused = true; }, { passive: true });
    root.addEventListener('touchend', () => { clearTimeout(touchTimer); touchTimer = setTimeout(() => { paused = false; }, 4000); }, { passive: true });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(index - 1, true);
      if (e.key === 'ArrowRight') go(index + 1, true);
    });
    let startX = null;
    track.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    track.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1), true);
      startX = null;
    });
    go(0);
    start();
  }

  /* ------------------------------------------------------------------------
     9. TOASTS, MODALS & BOOKING
     ------------------------------------------------------------------------ */
  function toast(message, type = 'success') {
    let wrap = $('#toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toast-wrap';
      wrap.className = 'pointer-events-none fixed inset-x-0 top-[calc(1rem+env(safe-area-inset-top))] z-[100] flex flex-col items-center gap-2 px-4';
      wrap.setAttribute('role', 'status');
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    const iconName = type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check-circle';
    const tone = type === 'error' ? 'text-red-300' : type === 'info' ? 'text-sky-300' : 'text-brand-400';
    const el = document.createElement('div');
    el.className = 'toast pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl bg-navy-900 px-4 py-3.5 text-sm text-white shadow-lift ring-1 ring-white/10';
    el.innerHTML = `${icon(iconName, `mt-px h-5 w-5 shrink-0 ${tone}`)}<p class="leading-relaxed">${message}</p>`;
    wrap.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
    setTimeout(() => { el.classList.remove('is-in'); setTimeout(() => el.remove(), 320); }, 4000);
  }

  /** Generic accessible modal helpers (used by booking + dashboard). */
  const modalStack = [];
  function openModal(el) {
    if (!el) return;
    modalStack.push({ el, lastFocus: document.activeElement });
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add('is-open');
    lockScroll();
    setTimeout(() => {
      const target = $('[data-autofocus]', el) || $('input:not([type="hidden"]):not(.sr-only), button:not([data-modal-close])', el);
      if (target) target.focus({ preventScroll: true });
    }, 80);
  }
  function closeModal(el) {
    const idx = modalStack.findIndex((m) => m.el === el);
    if (idx === -1) return;
    const [{ lastFocus }] = modalStack.splice(idx, 1);
    el.classList.remove('is-open');
    unlockScroll();
    setTimeout(() => { el.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', (e) => {
    const top = modalStack[modalStack.length - 1];
    if (!top) return;
    if (e.key === 'Escape') closeModal(top.el);
    else trapFocus(e, top.el);
  });
  document.addEventListener('click', (e) => {
    const closer = e.target.closest('[data-modal-close]');
    if (closer) closeModal(closer.closest('.modal'));
  });

  function nextOpenDays(count) {
    const days = [];
    const d = new Date();
    while (days.length < count) {
      d.setDate(d.getDate() + 1);
      if (C.hours.openDays.includes(d.getDay())) {
        days.push({
          date: new Date(d),
          dow: d.toLocaleDateString('en-PK', { weekday: 'short' }),
          day: d.getDate(),
          mon: d.toLocaleDateString('en-PK', { month: 'short' }),
          long: d.toLocaleDateString('en-PK', { weekday: 'long', month: 'long', day: 'numeric' }),
        });
      }
    }
    return days;
  }

  let bookingEl = null;
  const SLOTS = ['9:00 AM', '10:00 AM', '11:30 AM', '1:00 PM', '2:30 PM', '4:00 PM'];

  function buildBooking() {
    const days = nextOpenDays(6);
    const el = document.createElement('div');
    el.className = 'modal fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'book-title');
    el.hidden = true;
    el.innerHTML = `
      <div class="absolute inset-0 bg-navy-950/50 backdrop-blur-sm" data-modal-close></div>
      <div class="modal-panel relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-lift sm:max-w-lg sm:rounded-3xl">
        <button type="button" class="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-navy-900" aria-label="Close" data-modal-close>${icon('x', 'h-5 w-5')}</button>
        <div class="p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] min-[360px]:px-6 sm:p-8" data-book-step="form">
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">${icon('calendar', 'h-6 w-6')}</span>
          <h2 id="book-title" class="mt-5 font-display text-2xl font-bold text-navy-900">Book a 15-minute call</h2>
          <p class="mt-2 text-slate-600">Talk to a net metering expert about your projects. No pressure, no sales script.</p>
          <form class="mt-6 space-y-6" novalidate data-book-form>
            <fieldset>
              <legend class="field-label">Pick a day</legend>
              <div class="no-scrollbar scroll-hint -mx-1 flex gap-2 overflow-x-auto px-1 py-1" data-scroll-hint>
                ${days.map((d, i) => `
                <label class="pill-option shrink-0">
                  <input type="radio" name="day" value="${i}" ${i === 0 ? 'checked' : ''}>
                  <span class="pill-ui flex w-[68px] flex-col items-center px-2 py-2.5">
                    <span class="text-[11px] font-semibold uppercase tracking-wide">${d.dow}</span>
                    <span class="font-display text-lg font-bold leading-tight">${d.day}</span>
                    <span class="text-[11px]">${d.mon}</span>
                  </span>
                </label>`).join('')}
              </div>
            </fieldset>
            <fieldset class="field">
              <legend class="field-label">Pick a time <span class="font-normal text-slate-500">(${C.hours.zoneLabel})</span></legend>
              <div class="grid grid-cols-3 gap-2" data-slots></div>
              <p class="field-error"></p>
            </fieldset>
            <div class="grid gap-4 sm:grid-cols-2">
              <div class="field">
                <label class="field-label" for="book-name">Your name</label>
                <input id="book-name" name="name" class="input" autocomplete="name" placeholder="Ali Raza">
                <p class="field-error"></p>
              </div>
              <div class="field">
                <label class="field-label" for="book-email">Work email</label>
                <input id="book-email" name="email" type="email" class="input" autocomplete="email" placeholder="you@company.com">
                <p class="field-error"></p>
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-lg w-full">Confirm booking ${icon('arrow-right', 'arrow h-5 w-5')}</button>
          </form>
        </div>
        <div class="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center sm:p-10" data-book-step="done" hidden>
          <svg class="check-anim mx-auto h-20 w-20 text-brand-600" viewBox="0 0 56 56" fill="none" aria-hidden="true"><circle cx="28" cy="28" r="26" stroke="currentColor" stroke-width="3"/><path d="m17 29 7 7 15-16" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <h2 class="mt-6 font-display text-2xl font-bold text-navy-900" tabindex="-1" data-book-done-title>You’re booked!</h2>
          <p class="mt-3 text-slate-600" data-book-summary></p>
          <button type="button" class="btn btn-primary btn-lg mt-8 w-full" data-modal-close>Done</button>
        </div>
      </div>`;
    document.body.appendChild(el);

    const form = $('[data-book-form]', el);
    const slotWrap = $('[data-slots]', el);
    const renderSlots = (dayIndex) => {
      slotWrap.innerHTML = SLOTS.map((s, i) => {
        const booked = (dayIndex * 7 + i * 3) % 5 === 0;
        return `<label class="pill-option"><input type="radio" name="slot" value="${s}" ${booked ? 'disabled' : ''}><span class="pill-ui flex min-h-[44px] items-center justify-center px-2 text-sm font-semibold">${s}</span></label>`;
      }).join('');
    };
    renderSlots(0);
    form.addEventListener('change', (e) => {
      if (e.target.name === 'day') renderSlots(Number(e.target.value));
      if (e.target.name === 'slot') setFieldError(slotWrap.querySelector('input'), '');
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name;
      const email = form.elements.email;
      const slot = form.querySelector('input[name="slot"]:checked');
      const day = days[Number(form.querySelector('input[name="day"]:checked').value)];
      let ok = true;
      const firstSlot = slotWrap.querySelector('input');
      setFieldError(firstSlot, slot ? '' : 'Please pick a time.');
      if (!slot) ok = false;
      setFieldError(name, name.value.trim() ? '' : 'Please enter your name.');
      if (!name.value.trim()) ok = false;
      setFieldError(email, isEmail(email.value) ? '' : 'Please enter a valid email address.');
      if (!isEmail(email.value)) ok = false;
      if (!ok) { const bad = form.querySelector('.is-invalid'); if (bad) bad.focus(); return; }

      const btn = form.querySelector('button[type="submit"]');
      const label = btn.innerHTML;
      btn.classList.add('is-loading');
      btn.innerHTML = '<span class="spinner"></span> Booking…';
      setTimeout(() => {
        btn.classList.remove('is-loading');
        btn.innerHTML = label;
        $('[data-book-step="form"]', el).hidden = true;
        $('[data-book-step="done"]', el).hidden = false;
        $('[data-book-summary]', el).innerHTML = `<strong class="text-navy-900">${day.long} at ${slot.value} CT</strong><br>We’ll send a calendar invite to ${escapeHtml(email.value.trim())}.`;
        const title = $('[data-book-done-title]', el);
        if (title) title.focus();
      }, 900);
    });
    return el;
  }

  function openBooking() {
    if (mobileMenu.isOpen()) mobileMenu.close(false);
    if (!bookingEl) bookingEl = buildBooking();
    $('[data-book-step="form"]', bookingEl).hidden = false;
    $('[data-book-step="done"]', bookingEl).hidden = true;
    openModal(bookingEl);
    setTimeout(() => setupScrollHints(bookingEl), 60);
  }

  /* ------------------------------------------------------------------------
     Global delegated listeners (work for content rendered later, too)
     ------------------------------------------------------------------------ */
  function initGlobalListeners() {
    document.addEventListener('click', (e) => {
      const book = e.target.closest('[data-book-call]');
      if (book) { e.preventDefault(); openBooking(); return; }

      const acc = e.target.closest('[data-acc-trigger]');
      if (acc) {
        const item = acc.closest('.acc-item');
        const group = acc.closest('[data-accordion]');
        const willOpen = !item.classList.contains('is-open');
        if (group && group.dataset.accordion === 'single') {
          $$('.acc-item.is-open', group).forEach((other) => { if (other !== item) setAccordion(other, false); });
        }
        setAccordion(item, willOpen);
        return;
      }

      const promo = e.target.closest('[data-promo-close]');
      if (promo) {
        const bar = $('#promo-bar');
        if (bar) bar.remove();
        store.set('gs_promo_closed', true);
      }
    });

    document.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-newsletter]');
      if (!form) return;
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!isEmail(input.value)) { setFieldError(input, 'Please enter a valid email address.'); input.focus(); return; }
      setFieldError(input, '');
      form.reset();
      toast('Thanks for subscribing! Look out for our next update.');
    });

    // Image fade-in + graceful fallback if a photo ever fails to load
    document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG') markLoaded(e.target); }, true);
    document.addEventListener('error', (e) => {
      const img = e.target;
      if (img.tagName !== 'IMG' || img.dataset.fallback) return;
      img.dataset.fallback = '1';
      img.removeAttribute('srcset');
      img.src = FALLBACK_IMG;
    }, true);
    window.addEventListener('load', () => $$('img.img-fade').forEach(markLoaded));

    // While a field is focused on a phone (keyboard open), hide the floating
    // WhatsApp button and un-stick bottom bars so nothing covers the input.
    const TYPING = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]), textarea, select';
    document.addEventListener('focusin', (e) => {
      if (e.target.matches && e.target.matches(TYPING)) document.body.classList.add('is-typing');
    });
    document.addEventListener('focusout', () => {
      setTimeout(() => {
        const a = document.activeElement;
        if (!(a && a.matches && a.matches(TYPING))) document.body.classList.remove('is-typing');
      }, 60);
    });

    setupFabYield();
  }

  /** Phones and tablets: the floating WhatsApp button steps aside whenever a
      button, link or form control is underneath it, so it never covers one. */
  let fabCheck = () => {};
  function setupFabYield() {
    const fab = $('.wa-fab');
    if (!fab) return;
    const touchLayout = window.matchMedia('(max-width: 1023.98px), (pointer: coarse) and (max-width: 1279.98px)');
    const TAPPABLE = 'a[href], button, input, select, textarea, label, summary, [role="button"], [role="tab"], [role="switch"], [data-fab-avoid]';
    // Sample the button's footprint plus a small margin (centre, top, left side, bottom)
    const POINTS = [[0, 0], [0, -1], [-0.71, -0.71], [-1, 0], [-0.71, 0.71], [0, 1]];
    let last = 0;
    let timer = 0;
    const covers = () => {
      const r = fab.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const reach = fab.offsetWidth / 2 + (fab.classList.contains('fab-yield') ? 12 : 6);
      return POINTS.some(([dx, dy]) => {
        const under = document.elementsFromPoint(cx + dx * reach, cy + dy * reach).find((el) => !fab.contains(el));
        return !!(under && under.closest(TAPPABLE));
      });
    };
    // While scrolling it may hide at once, but only comes back once scrolling
    // has stopped over a clear spot, so it doesn't blink on and off.
    let scrolling = false;
    let idle = 0;
    const check = () => {
      last = Date.now();
      if (touchLayout.matches && covers()) fab.classList.add('fab-yield');
      else if (!scrolling) fab.classList.remove('fab-yield');
    };
    // Throttled: at most one check every ~90ms
    fabCheck = () => {
      clearTimeout(timer);
      timer = setTimeout(() => requestAnimationFrame(check), Math.max(0, 90 - (Date.now() - last)));
    };
    window.addEventListener('scroll', () => {
      scrolling = true;
      clearTimeout(idle);
      idle = setTimeout(() => { scrolling = false; fabCheck(); }, 180);
      fabCheck();
    }, { passive: true });
    window.addEventListener('resize', fabCheck);
    window.addEventListener('load', fabCheck);
    if (touchLayout.addEventListener) touchLayout.addEventListener('change', fabCheck);
    // Content can move under the button without scrolling (accordions, form steps)
    document.addEventListener('click', () => setTimeout(fabCheck, 380));
  }

  /** Swipeable rows: fade the right edge until the user reaches the end. */
  function setupScrollHints(root = document) {
    $$('[data-scroll-hint]', root).forEach((el) => {
      const update = () => el.classList.toggle('at-end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
      if (!el.dataset.hintReady) {
        el.dataset.hintReady = '1';
        el.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
      }
      update();
    });
  }

  /** Wait until Tailwind (CDN) has finished generating CSS, to avoid layout jumps. */
  function whenStylesSettle(done) {
    const size = () => { let n = 0; document.querySelectorAll('style').forEach((s) => { n += s.textContent.length; }); return n; };
    let last = size();
    let stable = 0;
    let waited = 0;
    (function tick() {
      setTimeout(() => {
        const now = size();
        waited += 40;
        if (now === last && now > 0) stable += 40; else { stable = 0; last = now; }
        if (stable >= 120 || waited >= 1500) done(); else tick();
      }, 40);
    })();
  }

  /* ------------------------------------------------------------------------
     10. INIT + PUBLIC API
     ------------------------------------------------------------------------ */
  function hydrate(root = document) {
    hydrateIcons(root);
    bindImages(root);
    bindData(root);
    setupReveal(root);
    setupCounters(root);
    $$('[data-carousel]', root).forEach(initCarousel);
    $$('[data-year]', root).forEach((el) => { el.textContent = new Date().getFullYear(); });
    $$('img.img-fade', root).forEach((img) => { if (img.complete && img.naturalWidth) markLoaded(img); });
    $$('input[type="range"].range', root).forEach(setRangeFill);
    setupScrollHints(root);
  }

  function start() {
    hydrate(document);
    initHeader();
    whenStylesSettle(() => requestAnimationFrame(() => {
      document.body.classList.add('is-ready');
      window.GS.ready = true;
      document.dispatchEvent(new CustomEvent('gs:ready'));
      setupScrollHints(document);
      fabCheck();
      // Re-apply #hash scrolling once dynamic sections exist
      if (page !== 'dashboard' && location.hash.length > 1) {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 80);
      }
    }));
  }

  // Render shared layout immediately; page scripts (loaded after this file)
  // render their own sections; everything is hydrated on DOMContentLoaded.
  renderHeader();
  renderFooter();
  renderFab();
  renderCtaBands();
  initGlobalListeners();

  window.GS = {
    data: D, page, reducedMotion,
    $, $$, icon, money, number, escapeHtml, isEmail, isPhone, store, tween, setRangeFill, setFieldError, trapFocus,
    imgUrl, waLink, fullAddress, logo, logoMark,
    toast, openModal, closeModal, openBooking, hydrate, lockScroll, unlockScroll, setupScrollHints,
    renderStats, renderPricingCards, renderTestimonials, faqItem, setAccordion,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else setTimeout(start, 0);
})();
