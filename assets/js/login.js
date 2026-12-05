/* ==========================================================================
   GreenSol Services: Client portal login (demo)
   Any email + password signs in. The "session" is stored in localStorage.
   ========================================================================== */
(function () {
  'use strict';

  const { data: D, $, icon, logo, imgUrl, isEmail, setFieldError, store, toast } = window.GS;

  // Logo + testimonial on the brand panel
  const logoSlot = $('[data-logo]');
  if (logoSlot) logoSlot.innerHTML = logo();
  const quote = $('#login-quote');
  const t = D.testimonials[3] || D.testimonials[0];
  if (quote && t) {
    quote.innerHTML = `
      <blockquote class="text-lg leading-relaxed text-white">“${t.quote}”</blockquote>
      <figcaption class="mt-5 flex items-center gap-3">
        <img src="${imgUrl(t.photo, 96, 96, 'crop=faces')}" alt="Portrait of ${t.name}" width="44" height="44" class="h-11 w-11 rounded-full object-cover ring-2 ring-white/30">
        <span class="text-sm"><span class="flex items-center gap-2 font-semibold text-white">${t.name}<span class="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-200">Sample</span></span><span class="text-slate-300">${t.role}, ${t.company}${t.location ? `, ${t.location}` : ''}</span></span>
      </figcaption>`;
  }

  const form = $('#login-form');
  const email = $('#email');
  const password = $('#password');

  // Sign out (dashboard links here with ?logout=1)
  if (new URLSearchParams(location.search).get('logout') === '1') {
    store.remove('gs_portal_user');
    toast('You’ve been signed out.', 'info');
  }
  const existing = store.get('gs_portal_user');
  if (existing && existing.email) email.value = existing.email;

  $('#fill-demo').addEventListener('click', () => {
    email.value = 'demo@greensolservices.com';
    password.value = 'demo-portal';
    setFieldError(email, '');
    setFieldError(password, '');
    password.focus();
  });

  $('#forgot').addEventListener('click', () => {
    toast('Demo mode: no password needed. Enter any email and password to continue.', 'info');
  });

  const toggle = $('#toggle-pw');
  toggle.addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(show));
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    toggle.innerHTML = icon(show ? 'eye-off' : 'eye', 'h-5 w-5');
  });

  [email, password].forEach((input) => input.addEventListener('input', () => {
    if (input.classList.contains('is-invalid')) setFieldError(input, '');
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    if (!isEmail(email.value)) { setFieldError(email, 'Enter a valid email address.'); ok = false; } else setFieldError(email, '');
    if (!password.value.trim()) { setFieldError(password, 'Enter any password (demo).'); ok = false; } else setFieldError(password, '');
    if (!ok) { (form.querySelector('.is-invalid') || email).focus(); return; }

    const btn = form.querySelector('button[type="submit"]');
    btn.classList.add('is-loading');
    btn.innerHTML = '<span class="spinner"></span> Signing in…';

    // Friendly display name from the email ("alex.smith@…" → "Alex Smith")
    const local = email.value.trim().split('@')[0].replace(/[0-9]+/g, '');
    const parts = local.split(/[._-]+/).filter((p) => p.length > 1);
    const generic = ['demo', 'info', 'admin', 'sales', 'office', 'hello', 'contact', 'test', 'user', 'team'];
    const name = parts.length && !generic.includes(parts[0].toLowerCase())
      ? parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join(' ')
      : D.portal.user.name;

    store.set('gs_portal_user', { email: email.value.trim(), name, signedInAt: Date.now() });
    setTimeout(() => { location.href = 'dashboard.html'; }, 900);
  });
})();
