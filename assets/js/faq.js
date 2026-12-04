/* ==========================================================================
   GreenSol Services: FAQ page
   Grouped accordions with live search and topic filters (data.js → faqs).
   ========================================================================== */
(function () {
  'use strict';

  const { data: D, $, $$, icon, escapeHtml, setAccordion } = window.GS;
  const groupsEl = $('#faq-groups');
  if (!groupsEl) return;

  let topic = 'all';
  let query = '';
  const reEscape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Topic chips
  const chips = $('#faq-chips');
  chips.innerHTML = [['all', 'All topics', 'layers'], ...D.faqs.map((g) => [g.id, g.title, g.icon])].map(([id, label, ic]) => `
    <button type="button" data-topic="${id}" aria-pressed="false" class="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition">
      ${icon(ic, 'h-4 w-4')} ${label}
    </button>`).join('');

  function highlight(text) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    return safe.replace(new RegExp(reEscape(escapeHtml(query)), 'gi'), (m) => `<mark class="rounded bg-sun-200/70 px-0.5 text-navy-900">${m}</mark>`);
  }

  function render() {
    $$('[data-topic]', chips).forEach((b) => {
      const on = b.dataset.topic === topic;
      b.setAttribute('aria-pressed', String(on));
      b.className = `inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${on ? 'bg-navy-900 text-white shadow-soft' : 'bg-white text-navy-900 ring-1 ring-slate-200 hover:ring-slate-300'}`;
    });

    const q = query.toLowerCase();
    let total = 0;
    const html = D.faqs
      .filter((g) => topic === 'all' || g.id === topic)
      .map((g) => {
        const items = g.items.filter((it) => !q || it.q.toLowerCase().includes(q) || it.a.toLowerCase().includes(q));
        if (!items.length) return '';
        total += items.length;
        return `
          <div id="${g.id}" class="scroll-mt-28">
            <div class="flex items-center gap-3">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">${icon(g.icon, 'h-5 w-5')}</span>
              <h2 class="font-display text-2xl font-bold tracking-tight text-navy-900">${g.title}</h2>
              <span class="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">${items.length}</span>
            </div>
            <div class="mt-5 space-y-3" data-accordion>
              ${items.map((it) => window.GS.faqItem(highlight(it.q), highlight(it.a))).join('')}
            </div>
          </div>`;
      }).join('');

    groupsEl.innerHTML = html;
    $('#faq-empty').hidden = total > 0;
    $('#faq-status').textContent = query ? `${total} result${total === 1 ? '' : 's'} for “${query}”` : '';
    // When searching, open the matches so answers are visible right away
    if (query) $$('.acc-item', groupsEl).forEach((item) => setAccordion(item, true));
  }

  chips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-topic]');
    if (!b) return;
    topic = b.dataset.topic;
    render();
  });

  let timer;
  $('#faq-search').addEventListener('input', (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => { query = e.target.value.trim(); render(); }, 150);
  });

  // Deep link: faq.html#pricing opens that topic
  const fromHash = location.hash.slice(1);
  if (D.faqs.some((g) => g.id === fromHash)) topic = fromHash;
  render();
})();
