/* ==========================================================================
   GreenSol Services: Pricing page
   Price cards, add-ons, live cost calculator, volume tiers and comparison.
   All prices come from data.js → pricing.
   ========================================================================== */
(function () {
  'use strict';

  const { data: D, $, $$, icon, money, tween, setRangeFill, renderPricingCards, faqItem } = window.GS;
  const P = D.pricing;
  const PRICE = P.prices;
  const TYPICAL = P.typical;
  const tiers = P.volumeTiers;

  /* ---------- Price cards & add-ons ---------- */
  renderPricingCards($('#pricing-cards'));

  const addons = $('#addons');
  if (addons) {
    addons.innerHTML = P.addOns.map((a) => `
      <li class="flex items-center gap-3 border-b border-slate-200/70 py-3.5 last:border-0 sm:[&:nth-last-child(2)]:border-0">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-brand-700 ring-1 ring-slate-200">${icon(a.icon, 'h-4 w-4')}</span>
        <span class="min-w-0 flex-1 text-[15px] font-medium text-navy-900">${a.name}</span>
        <span class="whitespace-nowrap text-right"><span class="font-display font-bold text-navy-900">${money(PRICE[a.key])}</span> <span class="hidden text-xs text-slate-500 sm:inline">${a.unit}</span></span>
      </li>`).join('');
  }

  // Fill inline price labels (e.g. "Rs 15,000 per project")
  $$('[data-price]').forEach((el) => {
    const v = PRICE[el.dataset.price];
    el.textContent = el.closest('.segmented') ? money(v) : `${money(v)} per project`;
  });

  /* ---------- Calculator ---------- */
  const CALC_ADDONS = [
    { key: 'interconnection', label: 'Net metering approval', icon: 'plug', quote: 'interconnection' },
    { key: 'permitting', label: 'Building & society NOC', icon: 'send', quote: 'permitting' },
    { key: 'proposal', label: 'Sales proposal + shade report', icon: 'presentation', quote: 'proposal' },
    { key: 'battery', label: 'Battery / hybrid add-on', icon: 'battery', quote: 'battery' },
  ];
  const addonWrap = $('#calc-addons');
  if (addonWrap) {
    addonWrap.innerHTML = CALC_ADDONS.map((a) => `
      <label class="flex cursor-pointer items-center justify-between gap-4 p-4 transition hover:bg-slate-50 sm:px-5">
        <span class="flex min-w-0 items-center gap-3.5">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 max-[359px]:hidden">${icon(a.icon, 'h-5 w-5')}</span>
          <span class="min-w-0"><span class="block hyphens-auto font-semibold text-navy-900">${a.label}</span><span class="text-sm text-slate-500">+${money(PRICE[a.key])} per project</span></span>
        </span>
        <span class="switch"><input type="checkbox" data-addon="${a.key}" aria-label="Include ${a.label}"><span class="switch-track"></span></span>
      </label>`).join('');
  }

  const el = {
    projects: $('#calc-projects'), projectsOut: $('#calc-projects-out'), planset: $('#calc-planset'),
    monthly: $('#calc-monthly'), annual: $('#calc-annual'), per: $('#calc-per'), discount: $('#calc-discount'),
    net: $('#calc-net'), tiers: $('#calc-tiers'), hint: $('#calc-tier-hint'),
    saveMonth: $('#calc-save-month'), saveYear: $('#calc-save-year'), cta: $('#calc-cta'),
    offer: $('#calc-offer'), offerRow: $('#calc-offer-row'),
  };

  if (el.tiers) {
    el.tiers.innerHTML = tiers.map(() => '<span class="h-full flex-1 rounded-[2px] bg-white/15 transition-colors duration-300"></span>').join('');
  }

  const tierFor = (n) => tiers.find((t) => n >= t.min && n <= t.max) || tiers[0];

  function calculate() {
    if (!el.projects) return;
    const n = Number(el.projects.value);
    const stamps = ($('input[name="calc-stamps"]:checked') || { value: 'none' }).value;
    const chosen = $$('[data-addon]').filter((c) => c.checked).map((c) => c.dataset.addon);

    let list = 0;
    let typical = 0;
    if (el.planset.checked) { list += PRICE.planSet; typical += TYPICAL.planSet; }
    if (stamps === 'one') { list += PRICE.peStamp; typical += TYPICAL.peStamp; }
    if (stamps === 'both') { list += PRICE.bothStamps; typical += TYPICAL.bothStamps; }
    chosen.forEach((k) => { list += PRICE[k]; typical += TYPICAL[k]; });

    const tier = tierFor(n);
    const netPer = list * (1 - tier.discount / 100);
    const monthly = netPer * n;
    const saveMonth = Math.max(0, typical * n - monthly);

    el.projectsOut.textContent = n;
    setRangeFill(el.projects);
    tween(el.monthly, monthly, (v) => money(Math.round(v)));
    tween(el.annual, monthly * 12, (v) => money(Math.round(v)));
    el.per.textContent = money(list);
    el.discount.textContent = tier.discount ? `${tier.discount}% (${tier.label} / mo)` : 'None yet';
    el.net.textContent = money(Math.round(netPer));
    // New clients: the first residential design is free (one time, at full list price)
    if (el.offerRow) {
      el.offerRow.hidden = !el.planset.checked;
      el.offer.textContent = money(-PRICE.planSet);
    }
    tween(el.saveMonth, saveMonth, (v) => money(Math.round(v)));
    tween(el.saveYear, saveMonth * 12, (v) => money(Math.round(v)));

    // Tier meter + hint
    const idx = tiers.indexOf(tier);
    $$('span', el.tiers).forEach((seg, i) => {
      seg.classList.toggle('bg-brand-400', i <= idx);
      seg.classList.toggle('bg-white/15', i > idx);
    });
    const next = tiers[idx + 1];
    el.hint.textContent = next
      ? `Add ${next.min - n} more project${next.min - n === 1 ? '' : 's'} a month to unlock ${next.discount}% off.`
      : 'You’re at our best volume rate. Ask us about portfolio pricing.';

    // Quote link carries the selection to the order form
    const services = [];
    if (el.planset.checked) services.push('plan-set');
    if (stamps === 'one') services.push('structural-stamp');
    if (stamps === 'both') services.push('structural-stamp', 'electrical-stamp');
    chosen.forEach((k) => services.push(k));
    el.cta.href = `quote.html?projects=${n}${services.length ? `&services=${services.join(',')}` : ''}${el.planset.checked ? '&offer=first-free' : ''}`;

    highlightTier(idx);
  }

  if (el.projects) {
    el.projects.addEventListener('input', calculate);
    $('#calc-form').addEventListener('change', calculate);
  }

  /* ---------- Volume table ---------- */
  const volumeRows = $('#volume-rows');
  function highlightTier(activeIdx) {
    if (!volumeRows) return;
    $$('tr', volumeRows).forEach((tr, i) => {
      const on = i === activeIdx;
      tr.classList.toggle('bg-brand-50', on);
      const tag = $('[data-tier-tag]', tr);
      if (tag) tag.hidden = !on;
    });
  }
  if (volumeRows) {
    volumeRows.innerHTML = tiers.map((t) => {
      const price = Math.round(PRICE.planSet * (1 - t.discount / 100));
      return `
        <tr class="transition-colors duration-300">
          <td class="whitespace-nowrap px-3 py-4 font-semibold text-navy-900 min-[360px]:px-4 sm:px-8">${t.label}<span data-tier-tag hidden class="ml-2 rounded-full bg-brand-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">You</span></td>
          <td class="px-2 py-4 min-[360px]:px-3 ${t.discount ? 'font-semibold text-brand-700' : 'text-slate-500'}">${t.discount ? `${t.discount}% off` : 'Standard'}</td>
          <td class="px-3 py-4 text-right font-display font-bold text-navy-900 min-[360px]:px-4 sm:px-8">${money(price)}</td>
        </tr>`;
    }).join('');
  }

  /* ---------- Comparison table ---------- */
  const compareRows = $('#compare-rows');
  if (compareRows) {
    const cell = (v, ours) => {
      if (v === true) return `<span class="inline-flex items-center gap-1.5 font-semibold text-brand-700">${icon('check-circle', 'h-5 w-5')}<span class="sr-only">Yes</span></span>`;
      if (v === false) return `<span class="inline-flex items-center text-slate-400">${icon('x-circle', 'h-5 w-5')}<span class="sr-only">No</span></span>`;
      return `<span class="${ours ? 'font-semibold text-navy-900' : 'text-slate-500'}">${v}</span>`;
    };
    compareRows.innerHTML = P.comparison.map((r) => `
      <tr>
        <th scope="row" class="px-6 py-4 font-medium text-slate-700 sm:px-8">${r.label}</th>
        <td class="bg-brand-50/50 px-3 py-4">${cell(r.us, true)}</td>
        <td class="px-6 py-4 sm:px-8">${cell(r.them, false)}</td>
      </tr>`).join('');
  }

  // Phones: the same comparison as stacked cards (label, then both answers)
  const compareCards = $('#compare-cards');
  if (compareCards) {
    const val = (v, ours) => {
      if (v === true) return `<span class="inline-flex items-center gap-1.5 font-semibold text-brand-700">${icon('check-circle', 'h-5 w-5')} Yes</span>`;
      if (v === false) return `<span class="inline-flex items-center gap-1.5 text-slate-500">${icon('x-circle', 'h-5 w-5 text-slate-400')} No</span>`;
      return `<span class="${ours ? 'font-semibold text-navy-900' : 'text-slate-600'}">${v}</span>`;
    };
    compareCards.innerHTML = P.comparison.map((r) => `
      <li class="rounded-2xl border border-slate-200 p-4">
        <p class="text-sm font-semibold text-navy-900">${r.label}</p>
        <dl class="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div class="rounded-xl bg-brand-50/70 p-3"><dt class="text-xs font-semibold uppercase tracking-wider text-brand-800">GreenSol</dt><dd class="mt-1">${val(r.us, true)}</dd></div>
          <div class="rounded-xl bg-slate-50 p-3"><dt class="text-xs font-semibold uppercase tracking-wider text-slate-500">Typical</dt><dd class="mt-1">${val(r.them, false)}</dd></div>
        </dl>
      </li>`).join('');
  }

  /* ---------- Pricing FAQ ---------- */
  const faq = $('#pricing-faq');
  if (faq) {
    const group = D.faqs.find((g) => g.id === 'pricing');
    faq.innerHTML = group.items.map((it) => faqItem(it.q, it.a)).join('');
    $$('.acc-item', faq).forEach((item) => item.classList.add('reveal'));
  }

  calculate();
})();
