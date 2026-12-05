/* ==========================================================================
   GreenSol Services: Home page
   Renders the data-driven sections and runs the two interactive tools:
   "Check your area" (city → DISCO) and the homeowner savings calculator.
   ========================================================================== */
(function () {
  'use strict';

  const {
    data: D, $, $$, icon, money, imgUrl, tween, setRangeFill, logoMark,
    renderStats, renderPricingCards, renderTestimonials, faqItem,
  } = window.GS;

  /* ---------- Stats band ---------- */
  renderStats($('#stats-grid'));

  /* ---------- Hero avatar stack ---------- */
  const avatars = $('#hero-avatars');
  if (avatars) {
    avatars.innerHTML = D.testimonials.map((t) =>
      `<img src="${imgUrl(t.photo, 64, 64, 'crop=faces')}" alt="" width="32" height="32" class="h-8 w-8 rounded-full object-cover ring-2 ring-navy-900">`
    ).join('');
  }

  /* ---------- Codes & coverage marquee ----------
     The list is written twice so it can loop seamlessly; the copy is hidden
     from screen readers. */
  const marquee = $('[data-marquee]');
  if (marquee) {
    const items = [
      ['map', `${D.company.serviceArea}`], ['stamp', 'PEC-registered engineers'], ['file-check', 'NEPRA net metering rules'],
      ['building', 'Building Code of Pakistan'], ['shield-check', 'Wind & seismic loads'], ['home', 'Residential rooftop'],
      ['layers', 'Commercial & industrial'], ['battery', 'Battery & hybrid'], ['zap', 'Net metering approval'],
      ['badge-check', `${D.company.approvalRate} first-time approvals`],
    ];
    const list = (hidden) => `
      <ul class="marquee-list"${hidden ? ' aria-hidden="true"' : ''}>
        ${items.map(([ic, label]) => `<li class="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-navy-900 ring-1 ring-slate-200/80">${icon(ic, 'h-4 w-4 text-brand-700')} ${label}</li>`).join('')}
      </ul>`;
    marquee.innerHTML = `<div class="marquee-track">${list(false)}${list(true)}</div>`;
  }

  /* ---------- Service cards (photo on top, icon overlapping it) ---------- */
  const serviceCards = $('#service-cards');
  if (serviceCards) {
    serviceCards.innerHTML = D.services.map((s) => {
      const [photo, alt] = (D.serviceImages && D.serviceImages[s.id]) || [D.images.servicesHero, ''];
      return `
      <a href="services.html#${s.id}" class="reveal card card-hover press group flex flex-col overflow-hidden">
        <div class="card-media img-wipe relative aspect-[2/1] overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 sm:aspect-[16/9]">
          <img data-img="${photo}" data-w="760" data-h="428" data-q="80" data-srcset sizes="(min-width: 1280px) 400px, (min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
               alt="${alt}" loading="lazy" decoding="async" width="760" height="428" class="img-fade h-full w-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-t from-navy-950/35 via-navy-950/0 to-transparent"></div>
        </div>
        <div class="relative flex flex-1 flex-col px-6 pb-6 sm:px-7 sm:pb-7">
          <span class="relative z-[1] -mt-7 grid h-14 w-14 place-items-center rounded-2xl bg-white text-brand-700 shadow-soft ring-4 ring-white transition-colors duration-300 group-hover:bg-brand-700 group-hover:text-white">${icon(s.icon, 'h-6 w-6')}</span>
          <h3 class="mt-5 font-display text-xl font-bold text-navy-900">${s.title}</h3>
          <p class="mt-2 flex-1 leading-relaxed text-slate-600">${s.short}</p>
          <div class="mt-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-5">
            <span class="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brand-700">Learn more ${icon('arrow-right', 'h-4 w-4 transition-transform group-hover:translate-x-1')}</span>
            <span class="inline-flex items-center gap-1.5 whitespace-nowrap text-right text-xs font-medium text-slate-500">${icon('clock', 'h-3.5 w-3.5 shrink-0')} ${s.turnaround}</span>
          </div>
        </div>
      </a>`;
    }).join('');
  }

  /* ---------- How it works ----------
     Each step: photo, numbered icon, text. A connecting line runs between the
     icons (vertical on phones, horizontal on desktop); home-motion.js draws it
     as the section scrolls into view and lights each step in turn. */
  const steps = $('#steps');
  if (steps) {
    const n = D.steps.length;
    const line = (dir) => `<span aria-hidden="true" class="step-line step-line-${dir}"><span class="step-line-fill"></span></span>`;
    steps.innerHTML = D.steps.map((s, i) => {
      const [photo, alt] = (D.stepImages && D.stepImages[i]) || [D.images.hero, ''];
      return `
      <li class="reveal step relative grid grid-cols-[4rem_minmax(0,1fr)] gap-x-5 lg:flex lg:flex-col lg:items-center lg:text-center" data-step>
        ${i < n - 1 ? `<span class="absolute left-8 top-[4.75rem] h-[calc(100%_-_3rem)] w-0 lg:hidden">${line('v')}</span>` : ''}
        <div class="col-start-2 row-start-1 mb-4 lg:order-1 lg:mb-0 lg:w-full">
          <div class="img-wipe step-media relative aspect-[16/9] overflow-hidden rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 shadow-soft ring-1 ring-slate-900/5 lg:aspect-[4/3]">
            <img data-img="${photo}" data-w="640" data-h="480" data-q="80" data-srcset sizes="(min-width: 1024px) 22vw, (min-width: 448px) 360px, 80vw"
                 alt="${alt}" loading="lazy" decoding="async" width="640" height="480" class="img-fade h-full w-full object-cover">
          </div>
        </div>
        <div class="relative col-start-1 row-span-2 row-start-1 lg:order-2 lg:mt-7 lg:w-full">
          ${i < n - 1 ? `<span class="absolute left-[calc(50%_+_3rem)] top-1/2 hidden w-[calc(100%_-_4rem)] -translate-y-1/2 lg:block">${line('h')}</span>` : ''}
          <div class="step-icon relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white text-brand-700 shadow-soft ring-1 ring-slate-200 lg:mx-auto">
            ${icon(s.icon, 'h-7 w-7')}
            <span class="step-num absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-navy-900 text-xs font-bold text-white ring-4 ring-white">${i + 1}</span>
          </div>
        </div>
        <div class="col-start-2 lg:order-3 lg:mt-6">
          <h3 class="font-display text-lg font-bold text-navy-900">${s.title}</h3>
          <p class="mt-2 text-slate-600 lg:mx-auto lg:max-w-[15rem]">${s.text}</p>
          <span class="mt-4 inline-flex items-center gap-1.5 rounded-full bg-sun-50 px-3 py-1 text-xs font-semibold text-sun-800 ring-1 ring-sun-200">${icon('clock', 'h-3.5 w-3.5')} ${s.time}</span>
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- Why choose us ---------- */
  const why = $('#why-points');
  if (why) {
    why.innerHTML = D.whyUs.map((w) => `
      <div class="reveal flex gap-4 sm:block">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-900 text-brand-400 shadow-soft">${icon(w.icon, 'h-6 w-6')}</span>
        <div>
          <h3 class="font-display text-lg font-bold text-navy-900 sm:mt-5">${w.title}</h3>
          <p class="mt-1.5 leading-relaxed text-slate-600 sm:mt-2">${w.text}</p>
        </div>
      </div>`).join('');
  }

  /* ---------- Pricing preview ---------- */
  renderPricingCards($('#pricing-preview'), ['plan-set', 'both-stamps', 'commercial']);

  /* ---------- Client portal mockup ---------- */
  const mock = $('#portal-mockup');
  if (mock) {
    const P = D.portal;
    const S = P.statuses;
    const count = (keys) => P.projects.filter((p) => keys.includes(p.status)).length;
    const approved = P.projects.find((p) => p.status === 'approved');
    const nav = [['dashboard', 'Overview', true], ['folder', 'Projects'], ['file-text', 'Documents'], ['credit-card', 'Billing']];
    const tiles = [
      ['Active', count(['drawing', 'pe-review', 'submitted']), 'layers'],
      ['In review', count(['pe-review', 'submitted']), 'clock'],
      ['Approved', count(['approved']), 'badge-check'],
    ];
    mock.setAttribute('role', 'img');
    mock.setAttribute('aria-label', 'Preview of the GreenSol client portal: project counts and a table of projects with live status badges');
    const phoneRows = P.projects.slice(0, 3).map((p) => `
            <div class="rounded-lg border border-slate-100 p-2">
              <p class="truncate text-[9px] font-semibold text-navy-900">${p.address}</p>
              <div class="mt-1 flex items-center justify-between gap-1">
                <span class="text-[8px] text-slate-500">${p.id}</span>
                <span class="badge ${S[p.status].badge} !gap-1 !px-1.5 !py-0.5 !text-[8px]" data-badge>${S[p.status].label}</span>
              </div>
            </div>`).join('');
    mock.dataset.portal = '';
    mock.innerHTML = `
      <!-- Laptop: dark bezel around the browser window, aluminium base below -->
      <div class="laptop lg:mr-[13%]">
      <div class="rounded-t-[1.1rem] bg-navy-950 p-1.5 shadow-[0_40px_80px_-24px_rgba(0,0,0,0.6)] ring-1 ring-white/15 sm:rounded-t-[1.6rem] sm:p-3">
      <div class="mx-auto mb-1.5 hidden h-1.5 w-1.5 rounded-full bg-white/20 sm:mb-2 sm:block"></div>
      <div class="overflow-hidden rounded-md bg-white sm:rounded-lg">
        <div class="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
          <div class="flex gap-1.5"><span class="h-3 w-3 rounded-full bg-[#FF5F57]"></span><span class="h-3 w-3 rounded-full bg-[#FEBC2E]"></span><span class="h-3 w-3 rounded-full bg-[#28C840]"></span></div>
          <div class="mx-auto flex items-center gap-1.5 rounded-lg bg-white px-3 py-1 text-[11px] text-slate-500 ring-1 ring-slate-200">${icon('lock', 'h-3 w-3')} portal.${D.company.domain}</div>
          <span class="w-12"></span>
        </div>
        <div class="grid sm:grid-cols-[156px_1fr]">
          <aside class="hidden border-r border-slate-100 p-3 sm:block">
            <div class="flex items-center gap-2 px-2 py-1.5">${logoMark('h-6 w-6')}<span class="font-display text-sm font-extrabold text-navy-900">Green<span class="text-brand-600">Sol</span></span></div>
            <div class="mt-4 space-y-1">
              ${nav.map(([ic, label, on]) => `<div class="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium ${on ? 'bg-brand-50 text-brand-800' : 'text-slate-500'}">${icon(ic, 'h-3.5 w-3.5')} ${label}</div>`).join('')}
            </div>
          </aside>
          <div class="p-4 sm:p-5">
            <div class="flex items-center justify-between gap-3">
              <div>
                <p class="text-[11px] text-slate-500">Welcome back</p>
                <p class="font-display text-sm font-bold text-navy-900">${P.user.name.split(' ')[0]}’s projects</p>
              </div>
              <span class="inline-flex items-center gap-1 rounded-lg bg-brand-700 px-2.5 py-1.5 text-[11px] font-semibold text-white">${icon('plus', 'h-3 w-3')} New order</span>
            </div>
            <div class="mt-4 grid grid-cols-3 gap-2.5">
              ${tiles.map(([label, value, ic]) => `
              <div class="rounded-xl border border-slate-100 p-3">
                <p class="flex items-center gap-1 text-[10px] font-medium text-slate-500 sm:text-[11px]">${icon(ic, 'h-3 w-3 text-brand-700')} ${label}</p>
                <p class="mt-1 font-display text-xl font-bold text-navy-900">${value}</p>
              </div>`).join('')}
            </div>
            <div class="mt-4 overflow-hidden rounded-xl border border-slate-100">
              <div class="grid grid-cols-[1fr_auto] gap-3 bg-slate-50 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:grid-cols-[76px_1fr_auto]">
                <span class="hidden sm:block">Project</span><span>Address</span><span>Status</span>
              </div>
              ${P.projects.slice(0, 4).map((p) => `
              <div class="grid grid-cols-[1fr_auto] items-center gap-3 border-t border-slate-100 px-3 py-2.5 text-xs sm:grid-cols-[76px_1fr_auto]">
                <span class="hidden font-semibold text-navy-900 sm:block">${p.id}</span>
                <span class="min-w-0">
                  <span class="block truncate font-medium text-slate-700">${p.address}, ${p.city}</span>
                  <span class="mt-1.5 block h-1 w-full max-w-[140px] overflow-hidden rounded-full bg-slate-100"><span class="block h-full origin-left rounded-full bg-brand-600" style="width:${S[p.status].progress}%" data-progress></span></span>
                </span>
                <span class="badge ${S[p.status].badge}" data-badge>${S[p.status].label}</span>
              </div>`).join('')}
            </div>
          </div>
        </div>
      </div>
      </div>
      <div class="relative mx-auto h-2.5 w-[106%] -translate-x-[2.8%] rounded-b-2xl bg-gradient-to-b from-slate-300 to-slate-500 shadow-[0_18px_30px_-12px_rgba(0,0,0,0.6)] sm:h-4">
        <span class="absolute left-1/2 top-0 h-1 w-[16%] -translate-x-1/2 rounded-b-md bg-slate-400/80 sm:h-1.5"></span>
      </div>
      </div>
      <!-- Phone (desktop only): the same projects on the mobile portal -->
      <div class="phone absolute -bottom-16 right-0 hidden w-[27%] max-w-[190px] rounded-[1.6rem] bg-navy-950 p-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/15 lg:block">
        <div class="overflow-hidden rounded-[1.25rem] bg-white">
          <div class="flex items-center justify-between px-3 pb-1.5 pt-2.5">
            <span class="text-[8px] font-semibold text-navy-900">9:41</span>
            <span class="h-1.5 w-8 rounded-full bg-navy-950"></span>
            <span class="flex gap-0.5"><span class="h-1.5 w-1.5 rounded-full bg-navy-900"></span><span class="h-1.5 w-2.5 rounded-sm bg-navy-900"></span></span>
          </div>
          <div class="space-y-2 px-2.5 pb-3">
            <div class="flex items-center gap-1.5">${logoMark('h-4 w-4')}<span class="font-display text-[10px] font-extrabold text-navy-900">Green<span class="text-brand-600">Sol</span></span></div>
            <div class="rounded-lg bg-brand-50 p-2">
              <p class="text-[8px] font-medium text-brand-800">Approved this month</p>
              <p class="font-display text-base font-bold leading-tight text-navy-900">${count(['approved'])}</p>
            </div>
            ${phoneRows}
          </div>
        </div>
      </div>
      ${approved ? `
      <div class="float-b absolute -bottom-12 -left-2 flex items-center gap-3 rounded-2xl bg-white p-3.5 pr-5 shadow-lift ring-1 ring-slate-900/5 sm:-left-4 lg:-left-8">
        <span class="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700">${icon('bell', 'h-5 w-5')}</span>
        <div><p class="text-sm font-semibold text-navy-900">${approved.id} approved</p><p class="text-xs text-slate-500">${approved.disco} · just now</p></div>
      </div>` : ''}`;
  }

  /* ---------- Testimonials & FAQ ---------- */
  renderTestimonials($('#testimonials'));

  const faqPreview = $('#faq-preview');
  if (faqPreview) {
    faqPreview.innerHTML = D.faqs.map((g) => faqItem(g.items[0].q, g.items[0].a)).join('');
    $$('.acc-item', faqPreview).forEach((item) => item.classList.add('reveal'));
  }

  /* ========================================================================
     CHECK YOUR AREA (demo: sample data from data.js → areas)
     The user picks or types a city; we show its electricity company (DISCO),
     a typical net metering approval time and the documents needed.
     ======================================================================== */
  (function initArea() {
    const form = $('#area-form');
    if (!form) return;
    const A = D.areas;
    const input = $('#area-input');
    const out = $('#area-result');
    const err = $('#area-error');
    const list = $('#area-cities');
    if (list) list.innerHTML = A.cities.map(([city]) => `<option value="${city}"></option>`).join('');

    const norm = (v) => v.toLowerCase().replace(/[^a-z]/g, '');
    const ALIASES = { isb: 'Islamabad', pindi: 'Rawalpindi', khi: 'Karachi', lhr: 'Lahore', fsd: 'Faisalabad', dgkhan: 'Dera Ghazi Khan', mingora: 'Swat', ryk: 'Rahim Yar Khan' };

    function lookup(raw) {
      const q = norm(raw);
      if (!q) return { error: 'Please type or pick your city, for example Lahore.' };
      const alias = ALIASES[q];
      const row = A.cities.find(([city]) => norm(city) === q || city === alias)
        || (q.length > 2 && A.cities.find(([city]) => norm(city).startsWith(q) || q.includes(norm(city))));
      if (!row) {
        return { error: 'We don’t have that city in our demo list yet. Try Lahore, Karachi, Islamabad, Faisalabad, Multan or Peshawar.' };
      }
      const [city, province, disco] = row;
      return { city, province, disco, ...A.discos[disco], documents: A.documents.concat(A.extraDocuments[disco] || []) };
    }

    function showLoading() {
      out.innerHTML = `
        <div class="rounded-3xl bg-white p-6 shadow-lift sm:p-8">
          <div class="flex items-center gap-3 text-navy-900"><span class="spinner text-brand-700"></span><p class="font-semibold">Finding your electricity company…</p></div>
          <div class="mt-6 grid grid-cols-2 gap-3">${'<div class="h-[72px] animate-pulse rounded-2xl bg-slate-100"></div>'.repeat(4)}</div>
        </div>`;
    }

    function render(r) {
      const rows = [
        ['Net metering approval', `Typically ${r.approval}`, 'clock'],
        ['How to apply', r.apply, 'send'],
        ['Regulator', 'NEPRA', 'shield-check'],
        ['Engineer stamp', 'Needed on the single-line diagram', 'stamp'],
        ['Meter', 'Bidirectional (green) meter', 'zap'],
        ['GreenSol coverage', 'Full service', 'badge-check'],
      ];
      out.innerHTML = `
        <div class="rounded-3xl bg-white p-6 shadow-lift sm:p-8">
          <div class="flex items-start justify-between gap-4">
            <div class="flex items-start gap-4">
              <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">${icon('plug', 'h-6 w-6')}</span>
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Local electricity company (DISCO)</p>
                <h3 class="mt-1 font-display text-lg font-bold leading-snug text-navy-900 sm:text-xl">${r.disco}</h3>
                <p class="text-sm text-slate-600">${r.name}</p>
                <p class="mt-1 flex items-center gap-1.5 text-sm text-slate-500">${icon('map-pin', 'h-4 w-4 shrink-0')} ${r.city}, ${r.province}</p>
              </div>
            </div>
            <span class="shrink-0 rounded-full bg-sun-50 px-2.5 py-1 text-[11px] font-semibold text-sun-800 ring-1 ring-sun-200">Sample data</span>
          </div>
          <dl class="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-200">
            ${rows.map(([k, v, ic]) => `
            <div class="bg-white p-4">
              <dt class="flex items-center gap-1.5 text-xs font-medium text-slate-500">${icon(ic, 'h-3.5 w-3.5 shrink-0')} ${k}</dt>
              <dd class="mt-1 text-sm font-semibold text-navy-900">${v}</dd>
            </div>`).join('')}
          </dl>
          <p class="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Documents needed</p>
          <ul class="mt-2.5 flex flex-wrap gap-2" aria-label="Documents needed">
            ${r.documents.map((x) => `<li class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-800 ring-1 ring-brand-100">${icon('check', 'h-3.5 w-3.5')} ${x}</li>`).join('')}
          </ul>
          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="quote.html?service=net-metering&city=${encodeURIComponent(r.city)}&province=${encodeURIComponent(r.province)}" class="btn btn-primary flex-1">Get a quote for ${r.city} ${icon('arrow-right', 'arrow h-4 w-4')}</a>
            <button type="button" class="btn btn-secondary" data-book-call>Ask an expert</button>
          </div>
        </div>`;
    }

    function run(value) {
      const result = lookup(value);
      if (result.error) {
        err.textContent = result.error;
        err.classList.add('is-visible');
        input.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'area-error');
        input.focus();
        return;
      }
      input.value = result.city;
      err.classList.remove('is-visible');
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      showLoading();
      setTimeout(() => render(result), 650);
    }

    form.addEventListener('submit', (e) => { e.preventDefault(); run(input.value); });
    $$('[data-city]').forEach((btn) => btn.addEventListener('click', () => { input.value = btn.dataset.city; run(btn.dataset.city); }));
  })();

  /* ========================================================================
     HOMEOWNER SAVINGS CALCULATOR (assumptions in data.js → savings)
     ======================================================================== */
  (function initSavings() {
    const S = D.savings;
    const bill = $('#sv-bill');
    const rate = $('#sv-rate');
    if (!bill || !rate) return;
    // Ranges come from data.js so the assumptions live in one place
    Object.assign(bill, { min: S.billMin, max: S.billMax, step: S.billStep });
    Object.assign(rate, { min: S.rateMin, max: S.rateMax, step: S.rateStep });
    bill.value = S.defaultBill;
    rate.value = S.defaultRate;
    const setText = (sel, text) => { const n = $(sel); if (n) n.textContent = text; };
    setText('#sv-bill-min', money(S.billMin)); setText('#sv-bill-max', money(S.billMax));
    setText('#sv-rate-min', money(S.rateMin)); setText('#sv-rate-max', money(S.rateMax));

    const out = {
      bill: $('#sv-bill-out'), rate: $('#sv-rate-out'), hint: $('#sv-sun-hint'),
      total: $('#sv-total'), cost: $('#sv-cost'), size: $('#sv-size'), panels: $('#sv-panels'),
      payback: $('#sv-payback'), month: $('#sv-month'), year1: $('#sv-year1'), co2: $('#sv-co2'),
    };
    const round100 = (v) => money(Math.round(v / 100) * 100);
    const round1000 = (v) => money(Math.round(v / 1000) * 1000);

    function calculate() {
      const monthly = Number(bill.value);
      const price = Number(rate.value);
      const level = ($('input[name="sun"]:checked') || { value: 'average' }).value;
      const sunHours = S.sunHours[level];

      const annualKwh = (monthly * 12 * S.energyShare) / price;
      const kw = annualKwh / (sunHours * 365 * S.systemDerate);
      const panels = Math.ceil((kw * 1000) / S.panelWatts);
      const cost = kw * S.costPerKw;
      const yearOne = annualKwh * price;

      let lifetime = 0;
      let payback = null;
      for (let y = 0; y < S.years; y += 1) {
        const saved = yearOne * Math.pow(1 + S.rateEscalator, y) * Math.pow(1 - S.degradation, y);
        if (payback === null && lifetime + saved >= cost) payback = y + (cost - lifetime) / saved;
        lifetime += saved;
      }

      out.bill.textContent = money(monthly);
      out.rate.textContent = `${money(price)}/unit`;
      out.hint.textContent = S.sunExamples[level];
      tween(out.total, Math.max(0, lifetime - cost), round1000);
      tween(out.cost, cost, round1000);
      tween(out.size, kw, (v) => v.toFixed(1));
      tween(out.panels, panels, (v) => String(Math.round(v)));
      if (out.month) tween(out.month, yearOne / 12, round100);
      tween(out.year1, yearOne, round100);
      tween(out.co2, annualKwh * S.co2PerKwh, (v) => v.toFixed(1));
      out.payback.textContent = payback === null ? '25+' : payback.toFixed(1);
      setRangeFill(bill);
      setRangeFill(rate);
    }

    [bill, rate].forEach((el) => el.addEventListener('input', calculate));
    $$('input[name="sun"]').forEach((el) => el.addEventListener('change', calculate));
    calculate();
  })();
})();
