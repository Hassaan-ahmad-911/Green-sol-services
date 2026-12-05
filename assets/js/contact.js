/* ==========================================================================
   GreenSol Services: Contact page
   Form validation + success state, live "open now" status, map.
   ========================================================================== */
(function () {
  'use strict';

  const { data: D, $, escapeHtml, isEmail, isPhone, setFieldError, reducedMotion } = window.GS;
  const C = D.company;
  const H = C.hours;

  /* Address + map */
  const addressLine = `${C.address.street}, ${C.address.area}, ${C.address.city}, ${C.address.country}`;
  $('#c-address').innerHTML = `${escapeHtml(C.address.street)}<br>${escapeHtml(C.address.area)}, ${escapeHtml(C.address.city)}, ${escapeHtml(C.address.country)}`;
  $('#map-address').textContent = addressLine;
  $('#map-frame').src = `https://maps.google.com/maps?q=${encodeURIComponent(C.mapQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  /* Topics */
  $('#c-topic').innerHTML = D.contactTopics.map((t) => `<option>${t}</option>`).join('');

  /* Business hours + live open/closed status (in the office time zone) */
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const fmtHour = (h) => `${((h + 11) % 12) + 1}:00 ${h < 12 ? 'AM' : 'PM'}`;
  const openDays = H.openDays.slice().sort();
  const isRange = openDays.every((d, i) => i === 0 || d === openDays[i - 1] + 1);
  const rows = [];
  if (isRange && openDays.length > 1) rows.push([`${DAYS[openDays[0]]} – ${DAYS[openDays[openDays.length - 1]]}`, `${fmtHour(H.openHour)} – ${fmtHour(H.closeHour)}`]);
  else openDays.forEach((d) => rows.push([DAYS[d], `${fmtHour(H.openHour)} – ${fmtHour(H.closeHour)}`]));
  DAYS.forEach((name, d) => { if (!H.openDays.includes(d)) rows.push([name, 'Closed']); });
  $('#hours-list').innerHTML = rows.map(([day, time]) => `
    <div class="flex items-center justify-between gap-4">
      <dt class="text-slate-600">${day}</dt>
      <dd class="font-semibold ${time === 'Closed' ? 'text-slate-400' : 'text-navy-900'}">${time}</dd>
    </div>`).join('');

  (function openStatus() {
    const el = $('#open-status');
    let day;
    let hour;
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: H.timezone, weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.find((p) => p.type === 'weekday').value);
      hour = Number(parts.find((p) => p.type === 'hour').value) % 24;
    } catch (e) {
      const now = new Date(); day = now.getDay(); hour = now.getHours();
    }
    const open = H.openDays.includes(day) && hour >= H.openHour && hour < H.closeHour;
    if (open) {
      el.className = 'inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800 ring-1 ring-brand-200';
      el.innerHTML = `<span class="h-2 w-2 rounded-full bg-brand-600"></span> Open now · until ${fmtHour(H.closeHour)}`;
      return;
    }
    // Find the next opening time
    let d = day;
    let label = '';
    for (let i = 0; i < 8; i += 1) {
      const candidate = (day + i) % 7;
      if (H.openDays.includes(candidate) && (i > 0 || hour < H.openHour)) {
        d = candidate;
        label = i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAYS[d].slice(0, 3);
        break;
      }
    }
    el.className = 'inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200';
    el.innerHTML = `<span class="h-2 w-2 rounded-full bg-slate-400"></span> Closed · opens ${label} ${fmtHour(H.openHour)}`;
  })();

  /* Contact form */
  const form = $('#contact-form');
  const RULES = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
    email: (v) => (isEmail(v) ? '' : 'Enter a valid email, like you@company.com.'),
    phone: (v) => (!v.trim() || isPhone(v) ? '' : 'Enter a valid phone number with area code.'),
    message: (v) => (v.trim().length >= 10 ? '' : 'Please add a few more details (10+ characters).'),
  };
  const check = (name) => {
    const el = form.elements[name];
    const msg = RULES[name](el.value);
    setFieldError(el, msg);
    return !msg;
  };

  form.addEventListener('input', (e) => { if (RULES[e.target.name] && e.target.classList.contains('is-invalid')) check(e.target.name); });
  form.addEventListener('focusout', (e) => { if (RULES[e.target.name] && e.target.value.trim()) check(e.target.name); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = Object.keys(RULES).map((name) => [name, check(name)]);
    const bad = results.find(([, ok]) => !ok);
    if (bad) { form.elements[bad[0]].focus(); return; }

    const btn = form.querySelector('button[type="submit"]');
    const label = btn.innerHTML;
    btn.classList.add('is-loading');
    btn.innerHTML = '<span class="spinner"></span> Sending…';
    setTimeout(() => {
      btn.classList.remove('is-loading');
      btn.innerHTML = label;
      const first = form.elements.name.value.trim().split(/\s+/)[0];
      $('#contact-success-text').innerHTML = `Thanks, ${escapeHtml(first)}. We’ll reply to <strong class="text-navy-900">${escapeHtml(form.elements.email.value.trim())}</strong> ${C.responseTime}.`;
      $('#contact-form-wrap').hidden = true;
      $('#contact-success').hidden = false;
      $('#contact-success').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      $('#contact-success-title').focus({ preventScroll: true });
      form.reset();
    }, 1000);
  });

  $('#contact-again').addEventListener('click', () => {
    $('#contact-success').hidden = true;
    $('#contact-form-wrap').hidden = false;
    form.elements.name.focus();
  });
})();
