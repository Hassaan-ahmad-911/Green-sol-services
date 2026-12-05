/* ==========================================================================
   GreenSol Services: Get a Quote / Order form (front-end demo)
   Five steps with validation, drag & drop uploads, a live estimate, a review
   step and a success screen. Submitted orders are saved in localStorage so
   they appear in the demo client portal.
   URL options: ?service=plan-set|pe-stamp|pe-stamps|both-stamps|permitting|
   interconnection|site-survey|proposal · ?type=residential|commercial|battery
   · ?services=a,b,c · ?projects=20 · ?city=Lahore&province=Punjab · ?offer=first-free
   ========================================================================== */
(function () {
  'use strict';

  const { data: D, $, $$, icon, money, escapeHtml, isEmail, isPhone, setFieldError, store, toast, reducedMotion } = window.GS;
  const form = $('#quote-form');
  if (!form) return;

  const Q = D.quote;
  const PRICE = D.pricing.prices;
  const STEPS = ['Project', 'Location & system', 'Files', 'Contact', 'Review'];
  const TOTAL = STEPS.length;
  const MAX_MB = 25;
  const params = new URLSearchParams(location.search);
  const state = {
    step: 1,
    files: { photos: [], bill: [], layout: [] },
    warnedNoFiles: false,
    offer: params.get('offer') === 'first-free',
    projects: Number(params.get('projects')) || 0,
  };

  /* ------------------------------------------------------------------------
     Build options from data.js
     ------------------------------------------------------------------------ */
  $('#type-options').innerHTML = Q.projectTypes.map((t) => `
    <label class="option">
      <input type="radio" name="type" value="${t.id}">
      <span class="option-ui flex-col p-4">
        <span class="flex items-start justify-between">
          <span class="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-navy-900">${icon(t.icon, 'h-5 w-5')}</span>
          <span class="option-check">${icon('check', 'h-3.5 w-3.5')}</span>
        </span>
        <span class="mt-4 font-semibold text-navy-900">${t.label}</span>
        <span class="mt-0.5 text-sm text-slate-500">${t.text}</span>
      </span>
    </label>`).join('');

  $('#service-options').innerHTML = Q.services.map((s) => `
    <label class="option">
      <input type="checkbox" name="services" value="${s.id}">
      <span class="option-ui items-center gap-3.5 p-4">
        <span class="option-check">${icon('check', 'h-3.5 w-3.5')}</span>
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 max-[359px]:hidden">${icon(s.icon, 'h-4 w-4')}</span>
        <span class="min-w-0 flex-1 hyphens-auto font-semibold text-navy-900">${s.label}</span>
        <span class="text-sm font-semibold text-slate-500">${money(s.price)}</span>
      </span>
    </label>`).join('');

  const addOptions = (sel, items) => $(sel).insertAdjacentHTML('beforeend', items.map((v) => `<option value="${v}">${v}</option>`).join(''));
  $('#province').insertAdjacentHTML('beforeend', D.provinces.map((name) => `<option value="${name}">${name}</option>`).join(''));
  $('#quote-cities').innerHTML = D.areas.cities.map(([city]) => `<option value="${city}"></option>`).join('');
  addOptions('#inverter', Q.inverterTypes);
  addOptions('#roof', Q.roofTypes);
  addOptions('#panel', Q.sanctionedLoads);

  // Electricity company (DISCO) for a city, from the demo list in data.js
  const discoFor = (city) => {
    const c = String(city).trim().toLowerCase();
    const row = D.areas.cities.find(([name]) => name.toLowerCase() === c);
    return row ? row[2] : 'Confirming your DISCO';
  };
  addOptions('#referral', Q.referral);
  form.elements.panel.value = Q.defaultLoad;
  $('[data-rush-fee]').textContent = `(+${money(PRICE.rush)})`;
  $('[data-battery-fee]').textContent = `Adds battery / hybrid design (+${money(PRICE.battery)})`;

  /* Step labels under the progress bar */
  const labels = $('#step-labels');
  labels.innerHTML = STEPS.map((s, i) => `<li data-label="${i + 1}"><span></span><span class="truncate">${s}</span></li>`).join('');
  function updateLabels() {
    $$('[data-label]', labels).forEach((li) => {
      const n = Number(li.dataset.label);
      const done = n < state.step;
      const current = n === state.step;
      li.className = `flex items-center gap-2 text-xs font-medium ${current ? 'text-navy-900' : done ? 'text-brand-800' : 'text-slate-400'}`;
      const dot = li.firstElementChild;
      dot.className = `grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold transition-colors ${current ? 'bg-navy-900 text-white' : done ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-slate-500'}`;
      dot.innerHTML = done ? icon('check', 'h-3.5 w-3.5') : String(n);
    });
  }

  /* ------------------------------------------------------------------------
     Validation
     ------------------------------------------------------------------------ */
  const RULES = {
    street: (v) => (v.trim() ? '' : 'Please enter the address.'),
    city: (v) => (v.trim() ? '' : 'Please enter the city.'),
    province: (v) => (v ? '' : 'Please choose a province.'),
    postcode: (v) => (!v.trim() || /^\d{5}$/.test(v.trim()) ? '' : 'Postal codes have 5 digits, for example 54000.'),
    size: (v) => {
      const n = Number(String(v).replace(',', '.'));
      return n > 0 && n <= 5000 ? '' : 'Enter the system size in kW, for example 8.2.';
    },
    modules: (v) => (!v.trim() || (/^\d+$/.test(v.trim()) && Number(v) > 0) ? '' : 'Use a whole number, for example 20.'),
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your full name.'),
    company: (v) => (v.trim() ? '' : 'Please enter your company name.'),
    email: (v) => (isEmail(v) ? '' : 'Enter a valid email, like you@company.com.'),
    phone: (v) => (isPhone(v) ? '' : 'Enter a valid phone number with area code.'),
  };
  const STEP_FIELDS = { 2: ['street', 'city', 'province', 'postcode', 'size', 'modules'], 4: ['name', 'company', 'email', 'phone'] };

  function checkField(name) {
    const el = form.elements[name];
    const message = RULES[name](el.value);
    setFieldError(el, message);
    return !message;
  }

  function groupError(group, message) {
    const field = $(`[data-group="${group}"]`, form);
    if (!field) return;
    field.classList.toggle('has-error', Boolean(message));
    if (message) $('.field-error', field).textContent = message;
  }

  const fileCount = () => Object.values(state.files).reduce((sum, list) => sum + list.length, 0);

  function validateStep(n) {
    let ok = true;
    let firstBad = null;
    const fail = (el) => { ok = false; if (!firstBad) firstBad = el; };

    if (n === 1) {
      if (!$('input[name="type"]:checked', form)) { groupError('type', 'Please choose a project type.'); fail($('input[name="type"]', form)); }
      if (!$('input[name="services"]:checked', form)) { groupError('services', 'Pick at least one service.'); fail($('input[name="services"]', form)); }
    }
    (STEP_FIELDS[n] || []).forEach((name) => { if (!checkField(name)) fail(form.elements[name]); });
    if (n === 3 && !fileCount() && !state.warnedNoFiles) {
      state.warnedNoFiles = true;
      $('#files-warning').hidden = false;
      setNextLabel('Continue without files');
      return false;
    }
    if (n === 5 && !form.elements.terms.checked) {
      groupError('terms', 'Please accept the terms to submit your order.');
      fail(form.elements.terms);
    }
    if (!ok && firstBad) firstBad.focus();
    return ok;
  }

  /* ------------------------------------------------------------------------
     Step navigation
     ------------------------------------------------------------------------ */
  function setNextLabel(text, submit = false) {
    $('#btn-next').innerHTML = `${text} ${icon(submit ? 'send' : 'arrow-right', 'arrow h-5 w-5')}`;
  }

  function showStep(n, silent = false) {
    state.step = n;
    $$('fieldset[data-step]', form).forEach((fs) => {
      const on = Number(fs.dataset.step) === n;
      fs.hidden = !on;
      if (on) { fs.classList.remove('step-in'); void fs.offsetWidth; fs.classList.add('step-in'); }
    });

    const pct = Math.round((n / TOTAL) * 100);
    $('#step-num').textContent = n;
    $('#step-name').textContent = STEPS[n - 1];
    $('#step-pct').textContent = pct;
    $('#progress-bar').style.width = `${pct}%`;
    $('#progress').setAttribute('aria-valuenow', String(pct));
    updateLabels();

    const back = $('#btn-back');
    back.classList.toggle('invisible', n === 1);
    back.classList.toggle('max-sm:hidden', n === 1);
    if (n === 3 && state.warnedNoFiles && !fileCount()) setNextLabel('Continue without files');
    else setNextLabel(n === TOTAL ? 'Submit order' : 'Continue', n === TOTAL);
    if (n === TOTAL) renderReview();

    if (!silent) {
      const card = $('#quote-card');
      const top = card.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.5) card.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      const title = $(`fieldset[data-step="${n}"] [data-step-title]`, form);
      if (title) setTimeout(() => title.focus({ preventScroll: true }), 60);
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateStep(state.step)) return;
    if (state.step < TOTAL) showStep(state.step + 1);
    else submitOrder();
  });
  $('#btn-back').addEventListener('click', () => showStep(Math.max(1, state.step - 1)));
  $('#review').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-goto]');
    if (btn) showStep(Number(btn.dataset.goto));
  });

  /* Live feedback while typing */
  form.addEventListener('input', (e) => {
    const { name } = e.target;
    if (name === 'postcode' || name === 'modules') e.target.value = e.target.value.replace(/\D/g, '');
    if (RULES[name] && e.target.classList.contains('is-invalid')) checkField(name);
    updateSummary();
  });
  form.addEventListener('change', (e) => {
    const { name } = e.target;
    if (name === 'type') { groupError('type', ''); if (e.target.value === 'battery') { form.elements.battery.checked = true; toggleBattery(); } }
    if (name === 'services') groupError('services', '');
    if (name === 'terms') groupError('terms', '');
    if (name === 'battery') toggleBattery();
    if (RULES[name] && e.target.classList.contains('is-invalid')) checkField(name);
    updateSummary();
  });
  form.addEventListener('focusout', (e) => {
    const { name } = e.target;
    if (RULES[name] && e.target.value.trim()) checkField(name);
  });

  function toggleBattery() {
    const on = form.elements.battery.checked;
    const panel = $('#battery-details');
    panel.classList.toggle('is-open', on);
    panel.firstElementChild.inert = !on;
  }

  /* ------------------------------------------------------------------------
     File uploads (drag & drop + browse)
     ------------------------------------------------------------------------ */
  const ZONES = [
    { key: 'photos', title: 'Site photos', hint: 'Roof, main DB and meter', accept: 'image/*', icon: 'camera' },
    { key: 'bill', title: 'Electricity bill', hint: 'PDF or photo of a recent bill', accept: '.pdf,image/*', icon: 'receipt' },
    { key: 'layout', title: 'Roof layout', hint: 'Sketch, survey or CAD file', accept: '.pdf,.dwg,.dxf,image/*', icon: 'layers' },
  ];

  $('#dropzones').innerHTML = ZONES.map((z) => `
    <div class="flex flex-col">
      <label class="dropzone flex flex-1 flex-col items-center justify-center px-4 py-6 text-center sm:py-8" data-zone="${z.key}">
        <input type="file" class="sr-only" multiple accept="${z.accept}" data-zone-input="${z.key}" aria-describedby="${z.key}-hint">
        <span class="grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand-700 shadow-soft ring-1 ring-slate-200">${icon(z.icon, 'h-6 w-6')}</span>
        <span class="mt-4 font-semibold text-navy-900">${z.title}</span>
        <span id="${z.key}-hint" class="mt-1 text-xs text-slate-500">${z.hint}</span>
        <span class="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl text-sm font-semibold text-brand-700 sm:min-h-0">${icon('upload', 'h-4 w-4')} <span class="only-fine">Drop or browse</span><span class="only-coarse">Tap to upload</span></span>
      </label>
      <ul class="mt-3 space-y-2" data-zone-list="${z.key}" aria-live="polite"></ul>
    </div>`).join('');

  const fmtSize = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

  function renderFiles(key) {
    $(`[data-zone-list="${key}"]`).innerHTML = state.files[key].map((f, i) => `
      <li class="flex items-center gap-3 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">${icon(f.type && f.type.startsWith('image/') ? 'image' : 'file-text', 'h-4 w-4')}</span>
        <span class="min-w-0 flex-1">
          <span class="block truncate font-medium text-navy-900">${escapeHtml(f.name)}</span>
          <span class="text-xs text-slate-500">${fmtSize(f.size)}</span>
        </span>
        <button type="button" class="touch-target grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 sm:h-9 sm:w-9" aria-label="Remove ${escapeHtml(f.name)}" data-remove="${key}:${i}">${icon('x', 'h-4 w-4')}</button>
      </li>`).join('');
  }

  function addFiles(key, fileList) {
    const files = Array.from(fileList || []);
    const limit = MAX_MB * 1024 * 1024;
    const accepted = files.filter((f) => f.size <= limit);
    const skipped = files.length - accepted.length;
    state.files[key].push(...accepted);
    if (skipped) toast(`${skipped} file${skipped > 1 ? 's were' : ' was'} over ${MAX_MB} MB and skipped.`, 'error');
    if (accepted.length) {
      state.warnedNoFiles = false;
      $('#files-warning').hidden = true;
      if (state.step === 3) setNextLabel('Continue');
      toast(`${accepted.length} file${accepted.length > 1 ? 's' : ''} added.`);
    }
    renderFiles(key);
  }

  $$('[data-zone]').forEach((zone) => {
    const key = zone.dataset.zone;
    ['dragenter', 'dragover'].forEach((type) => zone.addEventListener(type, (e) => { e.preventDefault(); zone.classList.add('is-dragover'); }));
    ['dragleave', 'dragend'].forEach((type) => zone.addEventListener(type, (e) => { if (!zone.contains(e.relatedTarget)) zone.classList.remove('is-dragover'); }));
    zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('is-dragover'); addFiles(key, e.dataTransfer.files); });
  });
  $$('[data-zone-input]').forEach((input) => input.addEventListener('change', () => {
    addFiles(input.dataset.zoneInput, input.files);
    input.value = '';
  }));
  $('#dropzones').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove]');
    if (!btn) return;
    const [key, index] = btn.dataset.remove.split(':');
    state.files[key].splice(Number(index), 1);
    renderFiles(key);
  });
  // Stop the browser from opening files dropped outside a drop zone
  ['dragover', 'drop'].forEach((type) => window.addEventListener(type, (e) => {
    if (!(e.target.closest && e.target.closest('[data-zone]'))) e.preventDefault();
  }));

  /* ------------------------------------------------------------------------
     Live estimate (sidebar)
     ------------------------------------------------------------------------ */
  function updateSummary() {
    const fd = new FormData(form);
    const type = fd.get('type');
    const svc = fd.getAll('services');
    const structural = svc.includes('structural-stamp');
    const electrical = svc.includes('electrical-stamp');
    const lines = [];
    if (svc.includes('plan-set')) lines.push(['Solar design / plan set', PRICE.planSet]);
    if (structural && electrical) lines.push(['Structural + electrical stamps', PRICE.bothStamps]);
    else if (structural) lines.push(['Structural engineer stamp', PRICE.peStamp]);
    else if (electrical) lines.push(['Electrical engineer stamp', PRICE.peStamp]);
    if (svc.includes('permitting')) lines.push(['Building & society NOC', PRICE.permitting]);
    if (svc.includes('interconnection')) lines.push(['Net metering approval', PRICE.interconnection]);
    if (svc.includes('site-survey')) lines.push(['Site survey review', PRICE.siteSurvey]);
    if (svc.includes('proposal')) lines.push(['Sales proposal', PRICE.proposal]);
    if (fd.get('battery') && svc.includes('plan-set')) lines.push(['Battery / hybrid add-on', PRICE.battery]);
    if (fd.get('turnaround') === 'rush') lines.push(['Rush delivery (12 h)', PRICE.rush]);
    if (state.offer && type !== 'commercial' && svc.includes('plan-set')) lines.push(['First design free', -PRICE.planSet, true]);

    const list = $('#summary-lines');
    const totalEl = $('#summary-total');
    const monthlyEl = $('#summary-monthly');
    monthlyEl.hidden = true;

    if (type === 'commercial') {
      list.innerHTML = lines.filter((l) => l[1] > 0).map(([label]) => `<li class="flex items-center gap-2 text-slate-700">${icon('check', 'h-4 w-4 text-brand-700')} ${label}</li>`).join('')
        + '<li class="rounded-xl bg-mist p-3 text-slate-600">Commercial projects get a custom quote within 1 business day.</li>';
      totalEl.textContent = 'Custom';
      return;
    }
    if (!lines.length) {
      list.innerHTML = '<li class="rounded-xl bg-mist p-3 text-slate-500">Pick services to see your estimate.</li>';
      totalEl.textContent = money(0);
      return;
    }
    list.innerHTML = lines.map(([label, price, promo]) => `
      <li class="flex items-center justify-between gap-3">
        <span class="${promo ? 'font-semibold text-brand-700' : 'text-slate-700'}">${label}</span>
        <span class="font-semibold ${promo ? 'text-brand-700' : 'text-navy-900'}">${price < 0 ? '−' : ''}${money(Math.abs(price))}</span>
      </li>`).join('');
    const total = lines.reduce((sum, l) => sum + l[1], 0);
    totalEl.textContent = money(Math.max(0, total));

    if (state.projects > 1) {
      const tier = D.pricing.volumeTiers.find((t) => state.projects >= t.min && state.projects <= t.max) || { discount: 0 };
      const perProject = lines.filter((l) => !l[2]).reduce((sum, l) => sum + l[1], 0);
      const monthly = perProject * state.projects * (1 - tier.discount / 100);
      monthlyEl.hidden = false;
      monthlyEl.textContent = `≈ ${money(Math.round(monthly))}/month for ${state.projects} projects${tier.discount ? ` (${tier.discount}% volume discount)` : ''}`;
    }
  }

  /* ------------------------------------------------------------------------
     Review step
     ------------------------------------------------------------------------ */
  function renderReview() {
    const fd = new FormData(form);
    const v = (key) => escapeHtml(String(fd.get(key) || '').trim());
    const type = Q.projectTypes.find((t) => t.id === fd.get('type'));
    const services = fd.getAll('services').map((id) => (Q.services.find((s) => s.id === id) || {}).label).filter(Boolean);
    const filesLine = (key) => {
      const n = state.files[key].length;
      return n ? `${n} file${n > 1 ? 's' : ''}` : '<span class="font-normal text-slate-400">Not added</span>';
    };
    const sections = [
      { step: 1, title: 'Project', icon: 'layers', rows: [
        ['Project type', type ? type.label : '—'],
        ['Services', services.join(', ') || '—'],
        ['Turnaround', fd.get('turnaround') === 'rush' ? 'Rush (12 hours)' : 'Standard (24 hours)'],
      ] },
      { step: 2, title: 'Location & system', icon: 'map-pin', rows: [
        ['Project', v('projectName') || '—'],
        ['Address', [v('street'), v('city'), v('province'), v('postcode')].filter(Boolean).join(', ')],
        ['System size', `${v('size')} kW DC`],
        ['Modules', [v('modules'), v('moduleModel')].filter(Boolean).join(' × ') || '—'],
        ['Inverter', v('inverter')],
        ['Roof', v('roof')],
        ['Sanctioned load', v('panel')],
        ['Battery', fd.get('battery') ? (v('batteryModel') || 'Yes') : 'No'],
      ] },
      { step: 3, title: 'Files', icon: 'paperclip', rows: [
        ['Site photos', filesLine('photos')], ['Electricity bill', filesLine('bill')], ['Roof layout', filesLine('layout')],
      ] },
      { step: 4, title: 'Contact', icon: 'user', rows: [
        ['Name', v('name')], ['Company', v('company')], ['Email', v('email')], ['Phone', v('phone')], ['Preferred contact', v('contactPref')],
      ] },
    ];
    $('#review').innerHTML = sections.map((s) => `
      <section class="rounded-2xl border border-slate-200">
        <div class="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <h3 class="flex items-center gap-2.5 font-semibold text-navy-900"><span class="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-700">${icon(s.icon, 'h-4 w-4')}</span>${s.title}</h3>
          <button type="button" class="touch-target inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 sm:min-h-[40px]" data-goto="${s.step}" aria-label="Edit ${s.title}">Edit</button>
        </div>
        <dl class="grid gap-x-6 gap-y-3 px-5 py-4 text-sm sm:grid-cols-2">
          ${s.rows.map(([k, val]) => `<div><dt class="text-slate-500">${k}</dt><dd class="mt-0.5 break-words font-medium text-navy-900">${val}</dd></div>`).join('')}
        </dl>
      </section>`).join('');
  }

  /* ------------------------------------------------------------------------
     Submit (demo): save the order for the portal, show the success screen
     ------------------------------------------------------------------------ */
  function submitOrder() {
    const btn = $('#btn-next');
    btn.classList.add('is-loading');
    btn.innerHTML = '<span class="spinner"></span> Submitting…';
    const fd = new FormData(form);

    setTimeout(() => {
      const id = `GS-${24818 + Math.floor(Math.random() * 80)}`;
      const type = Q.projectTypes.find((t) => t.id === fd.get('type'));
      const services = fd.getAll('services').map((sid) => (Q.services.find((s) => s.id === sid) || {}).label).filter(Boolean);
      const orders = store.get('gs_orders', []);
      orders.unshift({
        id,
        customer: String(fd.get('projectName') || '').trim() || String(fd.get('street')).trim(),
        address: String(fd.get('street')).trim(),
        city: String(fd.get('city')).trim(),
        province: fd.get('province'),
        postcode: fd.get('postcode'),
        type: type && type.id === 'commercial' ? 'Commercial' : 'Residential',
        kw: Number(String(fd.get('size')).replace(',', '.')),
        modules: [fd.get('modules'), fd.get('moduleModel')].filter(Boolean).join(' × ') || 'To be confirmed',
        inverter: fd.get('inverter'),
        battery: fd.get('battery') ? (String(fd.get('batteryModel') || '').trim() || 'Battery storage') : '',
        roof: fd.get('roof'),
        disco: discoFor(String(fd.get('city'))),
        tariff: type && type.id === 'commercial' ? 'Confirming with your DISCO' : 'A-1 Residential',
        status: 'drawing',
        createdAt: Date.now(),
        services,
        files: fileCount(),
      });
      store.set('gs_orders', orders.slice(0, 10));

      const first = String(fd.get('name')).trim().split(/\s+/)[0];
      $('#success-text').innerHTML = `Thanks, ${escapeHtml(first)}. Order <strong class="text-navy-900">#${id}</strong> is in. We’ll send a confirmation to <strong class="text-navy-900">${escapeHtml(String(fd.get('email')).trim())}</strong>.`;
      btn.classList.remove('is-loading');
      form.hidden = true;
      document.body.classList.remove('has-bottom-bar');
      $('#quote-progress').hidden = true;
      $('#quote-success').hidden = false;
      $('#quote-card').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => $('#success-title').focus({ preventScroll: true }), 80);
    }, 1400);
  }

  $('#btn-new').addEventListener('click', () => {
    form.reset();
    Object.keys(state.files).forEach((k) => { state.files[k] = []; renderFiles(k); });
    state.warnedNoFiles = false;
    $('#files-warning').hidden = true;
    $$('.is-invalid', form).forEach((el) => setFieldError(el, ''));
    $$('.has-error', form).forEach((el) => el.classList.remove('has-error'));
    form.elements.panel.value = Q.defaultLoad;
    $('input[name="type"][value="residential"]', form).checked = true;
    $('input[name="services"][value="plan-set"]', form).checked = true;
    toggleBattery();
    form.hidden = false;
    document.body.classList.add('has-bottom-bar');
    $('#quote-progress').hidden = false;
    $('#quote-success').hidden = true;
    updateSummary();
    showStep(1);
  });

  /* ------------------------------------------------------------------------
     Prefill from the URL, then start
     ------------------------------------------------------------------------ */
  (function prefill() {
    const check = (id) => { const c = $(`input[name="services"][value="${id}"]`, form); if (c) c.checked = true; };
    const typeParam = params.get('type');
    const service = params.get('service');
    const services = params.get('services');
    const map = {
      'plan-set': ['plan-set'], 'pe-stamp': ['structural-stamp'], 'pe-stamps': ['structural-stamp', 'electrical-stamp'],
      'both-stamps': ['structural-stamp', 'electrical-stamp'], permitting: ['permitting'], interconnection: ['interconnection'],
      'site-survey': ['site-survey'], proposal: ['proposal'], 'net-metering': ['plan-set', 'interconnection'],
    };
    const typeInput = $(`input[name="type"][value="${Q.projectTypes.some((t) => t.id === typeParam) ? typeParam : 'residential'}"]`, form);
    if (typeInput) typeInput.checked = true;
    if (service && map[service]) map[service].forEach(check);
    if (services) services.split(',').forEach((id) => { if (id === 'battery') form.elements.battery.checked = true; else check(id); });
    if (!service && !services) check('plan-set');
    if (typeParam === 'commercial') { check('structural-stamp'); check('electrical-stamp'); }
    if (typeParam === 'battery') form.elements.battery.checked = true;
    const city = params.get('city');
    if (city && city.length <= 40) form.elements.city.value = city;
    const prov = params.get('province');
    if (prov && D.provinces.includes(prov)) form.elements.province.value = prov;
    if (state.offer) $('#offer-banner').hidden = false;
    toggleBattery();
  })();

  // Phones: the Back/Continue bar sticks to the bottom; lift the WhatsApp button above it
  document.body.classList.add('has-bottom-bar');
  updateSummary();
  showStep(1, true);
})();
