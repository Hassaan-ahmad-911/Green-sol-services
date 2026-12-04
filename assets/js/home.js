/* ==========================================================================
   GreenSol Services: Home page
   Renders the data-driven sections and runs the two interactive tools:
   "Check your AHJ" and the homeowner savings calculator.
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

  /* ---------- Service cards ---------- */
  const serviceCards = $('#service-cards');
  if (serviceCards) {
    serviceCards.innerHTML = D.services.map((s) => `
      <a href="services.html#${s.id}" class="reveal card card-hover group flex flex-col p-7">
        <span class="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition-colors duration-300 group-hover:bg-brand-700 group-hover:text-white">${icon(s.icon, 'h-6 w-6')}</span>
        <h3 class="mt-6 font-display text-xl font-bold text-navy-900">${s.title}</h3>
        <p class="mt-2 flex-1 leading-relaxed text-slate-600">${s.short}</p>
        <div class="mt-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-5">
          <span class="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brand-700">Learn more ${icon('arrow-right', 'h-4 w-4 transition-transform group-hover:translate-x-1')}</span>
          <span class="inline-flex items-center gap-1.5 whitespace-nowrap text-right text-xs font-medium text-slate-500">${icon('clock', 'h-3.5 w-3.5 shrink-0')} ${s.turnaround}</span>
        </div>
      </a>`).join('');
  }

  /* ---------- How it works ---------- */
  const steps = $('#steps');
  if (steps) {
    const n = D.steps.length;
    steps.innerHTML = D.steps.map((s, i) => `
      <li class="reveal relative flex gap-5 lg:block lg:text-center">
        ${i < n - 1 ? '<span aria-hidden="true" class="absolute left-8 top-[4.75rem] h-[calc(100%_-_3rem)] border-l-2 border-dashed border-slate-200 lg:left-[calc(50%_+_3rem)] lg:top-8 lg:h-0 lg:w-[calc(100%_-_4rem)] lg:border-l-0 lg:border-t-2"></span>' : ''}
        <div class="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white text-brand-700 shadow-soft ring-1 ring-slate-200 lg:mx-auto">
          ${icon(s.icon, 'h-7 w-7')}
          <span class="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-navy-900 text-xs font-bold text-white ring-4 ring-white">${i + 1}</span>
        </div>
        <div class="pt-1 lg:mt-6 lg:pt-0">
          <h3 class="font-display text-lg font-bold text-navy-900">${s.title}</h3>
          <p class="mt-2 text-slate-600 lg:mx-auto lg:max-w-[15rem]">${s.text}</p>
          <span class="mt-4 inline-flex items-center gap-1.5 rounded-full bg-sun-50 px-3 py-1 text-xs font-semibold text-sun-800 ring-1 ring-sun-200">${icon('clock', 'h-3.5 w-3.5')} ${s.time}</span>
        </div>
      </li>`).join('');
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
    mock.innerHTML = `
      <div class="overflow-hidden rounded-2xl bg-white shadow-[0_40px_80px_-24px_rgba(0,0,0,0.55)] ring-1 ring-white/10">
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
                  <span class="mt-1.5 block h-1 w-full max-w-[140px] overflow-hidden rounded-full bg-slate-100"><span class="block h-full rounded-full bg-brand-600" style="width:${S[p.status].progress}%"></span></span>
                </span>
                <span class="badge ${S[p.status].badge}">${S[p.status].label}</span>
              </div>`).join('')}
            </div>
          </div>
        </div>
      </div>
      ${approved ? `
      <div class="float-b absolute -bottom-12 -left-2 flex items-center gap-3 rounded-2xl bg-white p-3.5 pr-5 shadow-lift ring-1 ring-slate-900/5 sm:-left-4 lg:-left-8">
        <span class="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700">${icon('bell', 'h-5 w-5')}</span>
        <div><p class="text-sm font-semibold text-navy-900">${approved.id} approved</p><p class="text-xs text-slate-500">${approved.ahj} · just now</p></div>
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
     CHECK YOUR AHJ (demo: sample data from data.js → ahj)
     ======================================================================== */
  (function initAhj() {
    const form = $('#ahj-form');
    if (!form) return;
    const input = $('#ahj-input');
    const out = $('#ahj-result');
    const err = $('#ahj-error');

    const stateName = (abbr) => (D.usStates.find((s) => s[0] === abbr) || [abbr, abbr])[1];
    const stateFromZip = (zip) => {
      const prefix = parseInt(zip.slice(0, 3), 10);
      const range = D.zipRanges.find(([min, max]) => prefix >= min && prefix <= max);
      return range ? range[2] : null;
    };

    function lookup(raw) {
      const q = raw.trim();
      const zip = (q.match(/\b\d{5}\b/) || [])[0];
      if (zip) {
        const sample = D.ahj.samples.find((s) => s.zip === zip);
        if (sample) return { ...sample, location: `${sample.city}, ${sample.state} ${zip}` };
        const st = stateFromZip(zip);
        if (!st) return { error: 'We couldn’t match that ZIP code to a US state. Please check it and try again.' };
        return { ...D.ahj.generic, zip, state: st, location: `${stateName(st)} · ZIP ${zip}` };
      }
      const byCity = q.length > 2 && D.ahj.samples.find((s) => q.toLowerCase().includes(s.city.toLowerCase()));
      if (byCity) return { ...byCity, location: `${byCity.city}, ${byCity.state} ${byCity.zip}` };
      return { error: 'Please enter a 5-digit US ZIP code, for example 77002.' };
    }

    function showLoading() {
      out.innerHTML = `
        <div class="rounded-3xl bg-white p-6 shadow-lift sm:p-8">
          <div class="flex items-center gap-3 text-navy-900"><span class="spinner text-brand-700"></span><p class="font-semibold">Looking up your AHJ…</p></div>
          <div class="mt-6 grid grid-cols-2 gap-3">${'<div class="h-[72px] animate-pulse rounded-2xl bg-slate-100"></div>'.repeat(4)}</div>
        </div>`;
    }

    function render(r) {
      const rows = [
        ['Utility', r.utility, 'plug'],
        ['Typical review', r.review, 'clock'],
        ['Submission', r.submission, 'send'],
        ['Code cycle', r.code, 'file-text'],
        ['PE stamps', r.stamps, 'stamp'],
        ['GreenSol coverage', 'Full service', 'badge-check'],
      ];
      out.innerHTML = `
        <div class="rounded-3xl bg-white p-6 shadow-lift sm:p-8">
          <div class="flex items-start justify-between gap-4">
            <div class="flex items-start gap-4">
              <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">${icon('building', 'h-6 w-6')}</span>
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Authority having jurisdiction</p>
                <h3 class="mt-1 font-display text-lg font-bold leading-snug text-navy-900 sm:text-xl">${r.ahj}</h3>
                <p class="mt-1 flex items-center gap-1.5 text-sm text-slate-500">${icon('map-pin', 'h-4 w-4 shrink-0')} ${r.location}</p>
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
          <ul class="mt-5 flex flex-wrap gap-2" aria-label="Typical requirements">
            ${r.requirements.map((x) => `<li class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-800 ring-1 ring-brand-100">${icon('check', 'h-3.5 w-3.5')} ${x}</li>`).join('')}
          </ul>
          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="quote.html?zip=${r.zip}&state=${r.state}" class="btn btn-primary flex-1">Get a quote for this AHJ ${icon('arrow-right', 'arrow h-4 w-4')}</a>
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
        input.setAttribute('aria-describedby', 'ahj-error');
        input.focus();
        return;
      }
      err.classList.remove('is-visible');
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      showLoading();
      setTimeout(() => render(result), 650);
    }

    form.addEventListener('submit', (e) => { e.preventDefault(); run(input.value); });
    $$('[data-zip]').forEach((btn) => btn.addEventListener('click', () => { input.value = btn.dataset.zip; run(btn.dataset.zip); }));
  })();

  /* ========================================================================
     HOMEOWNER SAVINGS CALCULATOR (assumptions in data.js → savings)
     ======================================================================== */
  (function initSavings() {
    const S = D.savings;
    const bill = $('#sv-bill');
    const rate = $('#sv-rate');
    if (!bill || !rate) return;
    bill.value = S.defaultBill;
    rate.value = S.defaultRate;

    const out = {
      bill: $('#sv-bill-out'), rate: $('#sv-rate-out'), hint: $('#sv-sun-hint'),
      total: $('#sv-total'), cost: $('#sv-cost'), size: $('#sv-size'), panels: $('#sv-panels'),
      payback: $('#sv-payback'), year1: $('#sv-year1'), co2: $('#sv-co2'),
    };
    const round100 = (v) => money(Math.round(v / 100) * 100);

    function calculate() {
      const monthly = Number(bill.value);
      const price = Number(rate.value);
      const level = ($('input[name="sun"]:checked') || { value: 'average' }).value;
      const sunHours = S.sunHours[level];

      const annualKwh = (monthly * 12 * S.energyShare) / price;
      const kw = annualKwh / (sunHours * 365 * S.systemDerate);
      const panels = Math.ceil((kw * 1000) / S.panelWatts);
      const cost = kw * 1000 * S.costPerWatt;
      const yearOne = annualKwh * price;

      let lifetime = 0;
      let payback = null;
      for (let y = 0; y < S.years; y += 1) {
        const saved = yearOne * Math.pow(1 + S.rateEscalator, y) * Math.pow(1 - S.degradation, y);
        if (payback === null && lifetime + saved >= cost) payback = y + (cost - lifetime) / saved;
        lifetime += saved;
      }

      out.bill.textContent = money(monthly);
      out.rate.textContent = `$${price.toFixed(2)}/kWh`;
      out.hint.textContent = S.sunExamples[level];
      tween(out.total, Math.max(0, lifetime - cost), round100);
      tween(out.cost, cost, round100);
      tween(out.size, kw, (v) => v.toFixed(1));
      tween(out.panels, panels, (v) => String(Math.round(v)));
      tween(out.year1, yearOne, (v) => money(v));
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
