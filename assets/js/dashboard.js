/* ==========================================================================
   GreenSol Services: Client portal (demo)
   Hash-routed views: #overview · #projects · #project/GS-24817 · #documents
   · #billing · #support · #settings
   Data: data.js → portal (+ orders submitted through the quote form, saved
   in localStorage). Times are "hours ago" so the demo always looks current.
   ========================================================================== */
(function () {
  'use strict';

  const { data: D, $, $$, icon, money, escapeHtml, imgUrl, logo, store, toast, hydrate, openModal, closeModal, waLink } = window.GS;
  const P = D.portal;
  const S = P.statuses;
  const T = P.team;
  const view = $('#view');
  if (!view) return;

  const NOW = Date.now();
  const HOUR = 3600 * 1000;
  const user = store.get('gs_portal_user') || { name: P.user.name, email: 'demo@greensolservices.com' };
  const firstName = user.name.split(' ')[0];
  const isDefaultUser = user.name === P.user.name;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  const at = (hrs) => new Date(NOW - hrs * HOUR);
  const fmtDate = (d) => d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
  const fmtDateTime = (d) => d.toLocaleString('en-PK', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const ago = (hrs) => {
    if (hrs < 1 / 60) return 'just now';
    if (hrs < 1) return `${Math.round(hrs * 60)} min ago`;
    if (hrs < 24) return `${Math.round(hrs)}h ago`;
    const days = Math.round(hrs / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  };
  const fmtKw = (kw) => `${Number(kw).toLocaleString('en-PK', { maximumFractionDigits: 2 })} kW`;
  const card = (inner, cls = '') => `<section class="rounded-2xl border border-slate-200 bg-white ${cls}">${inner}</section>`;
  const avatar = (photo, name, size = 'h-9 w-9') => `<img src="${imgUrl(photo, 96, 96, 'crop=faces')}" alt="${escapeHtml(name)}" width="36" height="36" class="${size} shrink-0 rounded-full object-cover">`;
  const initials = (name) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  /* ------------------------------------------------------------------------
     Project data
     ------------------------------------------------------------------------ */
  const STAGES = ['Order received', 'Design & drafting', 'Quality check', 'Engineer review & stamp', 'Submitted to DISCO', 'Net metering approved'];
  const DONE = { drawing: 1, 'pe-review': 3, submitted: 5, approved: 6 }; // stages completed per status
  const ORDER = ['drawing', 'pe-review', 'submitted', 'approved'];

  const savedOrders = store.get('gs_orders', []).map((o) => {
    const hrs = Math.max(0.01, (NOW - o.createdAt) / HOUR);
    // Orders saved by older versions of the demo used US field names
    return {
      ...o, createdHrs: hrs, updatedHrs: hrs, isNew: true,
      province: o.province || '', postcode: o.postcode || '',
      disco: o.disco || 'Confirming your DISCO', tariff: o.tariff || 'A-1 Residential',
    };
  });

  function docsFor(p, done, times) {
    const big = p.type === 'Commercial';
    const docs = [];
    const add = (name, size, by, hrs, kind = 'pdf') => docs.push({ name, size, by, hrs, kind, project: p.id, customer: p.customer });
    if (p.isNew) {
      if (p.files) add(`Uploaded files (${p.files})`, 'Received', 'You', p.createdHrs, 'zip');
    } else {
      add('Site photos.zip', big ? '86.2 MB' : '24.6 MB', 'You', p.createdHrs, 'zip');
      add('Electricity bill.pdf', '0.8 MB', 'You', p.createdHrs);
      add(big ? 'Roof survey.pdf' : 'Roof measurements.pdf', big ? '5.4 MB' : '1.2 MB', 'You', p.createdHrs);
    }
    if (done >= 3) add(`Solar design v1, ${p.id}.pdf`, big ? '18.9 MB' : '6.4 MB', 'GreenSol', times[2]);
    if (done >= 4) {
      add('Solar design (engineer stamped).pdf', big ? '19.6 MB' : '6.9 MB', 'GreenSol', times[3]);
      add('Structural letter (stamped).pdf', '0.6 MB', 'GreenSol', times[3]);
      add('Electrical calcs (stamped).pdf', '0.9 MB', 'GreenSol', times[3]);
    }
    if (done >= 5) add('DISCO submission receipt.pdf', '0.2 MB', 'GreenSol', times[4]);
    if (done >= 6) add('Net metering approval letter.pdf', '1.1 MB', 'GreenSol', times[5]);
    return docs.sort((a, b) => a.hrs - b.hrs);
  }

  function enrich(p) {
    const done = DONE[p.status];
    const times = STAGES.map((_, i) => {
      if (i >= done) return null;
      if (done === 1) return p.createdHrs;
      return p.createdHrs - (p.createdHrs - p.updatedHrs) * (i / (done - 1));
    });
    return { ...p, done, times, docs: docsFor(p, done, times) };
  }

  const projects = [...savedOrders, ...P.projects].map(enrich);
  const byId = (id) => projects.find((p) => p.id === id);
  const counts = () => ORDER.map((k) => projects.filter((p) => p.status === k).length);

  // Session-only extras (comments, uploads, paid invoices)
  const session = {
    get(key, fallback) { try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; } },
    set(key, value) { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ } },
  };

  /* ------------------------------------------------------------------------
     Shell: logo, user, PM card, notifications, dropdowns, sidebar, search
     ------------------------------------------------------------------------ */
  const logoSlot = $('[data-logo]');
  if (logoSlot) logoSlot.innerHTML = logo();
  $('#nav-count').textContent = projects.length;
  $('#user-name').textContent = user.name;
  $('#user-company').textContent = P.user.company;
  $('#user-email').textContent = user.email;
  $('#user-avatar').innerHTML = isDefaultUser
    ? avatar(P.user.photo, user.name, 'h-8 w-8')
    : `<span class="grid h-8 w-8 place-items-center rounded-full bg-navy-900 text-xs font-bold text-white">${escapeHtml(initials(user.name))}</span>`;

  $('#pm-card').innerHTML = `
    <div class="flex items-center gap-3">
      ${avatar(T.pm.photo, T.pm.name, 'h-10 w-10')}
      <div class="min-w-0"><p class="text-xs text-slate-500">Your project manager</p><p class="truncate text-sm font-semibold text-navy-900">${T.pm.name}</p></div>
    </div>
    <div class="mt-3 grid grid-cols-2 gap-2">
      <a href="${waLink(`Hi ${T.pm.name.split(' ')[0]}, I have a question about my projects.`)}" target="_blank" rel="noopener" class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-white text-xs font-semibold text-navy-900 ring-1 ring-slate-200 transition hover:ring-slate-300 lg:min-h-[40px]">${icon('whatsapp', 'h-4 w-4 text-[#1DA851]')} WhatsApp</a>
      <a href="mailto:${D.company.email}" class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-white text-xs font-semibold text-navy-900 ring-1 ring-slate-200 transition hover:ring-slate-300 lg:min-h-[40px]">${icon('mail', 'h-4 w-4 text-brand-700')} Email</a>
    </div>`;

  // Notifications
  const notifications = [
    ...savedOrders.map((o) => ({ icon: 'clipboard-check', text: `Order ${o.id} received. Design starts shortly.`, hrs: o.createdHrs, project: o.id })),
    ...P.notifications,
  ];
  $('#notif-panel').innerHTML = `
    <div class="flex items-center justify-between px-3 pb-2 pt-1.5">
      <p class="font-display text-sm font-bold text-navy-900">Notifications</p>
      <button type="button" class="text-xs font-semibold text-brand-700 hover:text-brand-800" data-mark-read>Mark all read</button>
    </div>
    <ul class="max-h-80 overflow-y-auto">
      ${notifications.map((n) => `
      <li><a href="#project/${n.project}" class="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-slate-50">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">${icon(n.icon, 'h-4 w-4')}</span>
        <span class="min-w-0"><span class="block text-sm text-slate-700">${escapeHtml(n.text)}</span><span class="text-xs text-slate-400">${ago(n.hrs)}</span></span>
      </a></li>`).join('')}
    </ul>`;
  if (session.get('gs_notif_read', false)) $('#notif-dot').hidden = true;
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-mark-read]')) {
      $('#notif-dot').hidden = true;
      session.set('gs_notif_read', true);
      toast('All caught up!');
    }
  });

  // Dropdowns
  const closeDropdowns = () => $$('[data-dropdown]').forEach((dd) => {
    $('[data-dropdown-panel]', dd).classList.remove('is-open');
    $('[data-dropdown-trigger]', dd).setAttribute('aria-expanded', 'false');
  });
  $$('[data-dropdown]').forEach((dd) => {
    const trigger = $('[data-dropdown-trigger]', dd);
    const panel = $('[data-dropdown-panel]', dd);
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !panel.classList.contains('is-open');
      closeDropdowns();
      if (willOpen) { panel.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true'); }
    });
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) closeDropdowns(); });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-dropdown]')) closeDropdowns(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDropdowns(); });

  // Mobile sidebar
  const sidebar = $('#sidebar');
  const overlay = $('[data-sidebar-overlay]');
  const openBtn = $('[data-sidebar-open]');
  let sidebarOpen = false;
  function openSidebar() {
    if (sidebarOpen) return;
    sidebarOpen = true;
    overlay.hidden = false;
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
    sidebar.classList.remove('-translate-x-full');
    openBtn.setAttribute('aria-expanded', 'true');
    window.GS.lockScroll();
    setTimeout(() => { const c = $('[data-sidebar-close]', sidebar); if (c) c.focus(); }, 60);
  }
  function closeSidebar() {
    if (!sidebarOpen) return;
    sidebarOpen = false;
    overlay.classList.remove('is-open');
    sidebar.classList.add('-translate-x-full');
    openBtn.setAttribute('aria-expanded', 'false');
    window.GS.unlockScroll();
    setTimeout(() => { overlay.hidden = true; }, 300);
  }
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) closeSidebar(); });
  // Tapping a link inside the drawer closes it
  $$('a', sidebar).forEach((a) => a.addEventListener('click', () => { if (!window.matchMedia('(min-width: 1024px)').matches) closeSidebar(); }));
  openBtn.addEventListener('click', openSidebar);
  overlay.addEventListener('click', closeSidebar);
  $$('[data-sidebar-close]').forEach((b) => b.addEventListener('click', closeSidebar));
  sidebar.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSidebar(); });

  // Global search → Projects view
  const search = $('#global-search');
  $('#search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    location.hash = `projects?q=${encodeURIComponent(search.value.trim())}`;
  });
  let searchTimer;
  search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const q = search.value.trim();
      if (location.hash.startsWith('#projects') || q) {
        history.replaceState(null, '', `#projects${q ? `?q=${encodeURIComponent(q)}` : ''}`);
        route({ keepFocus: true });
      }
    }, 250);
  });

  // Clickable table rows
  view.addEventListener('click', (e) => {
    const row = e.target.closest('tr[data-href]');
    if (row && !e.target.closest('a, button')) location.hash = row.dataset.href;
  });

  /* ------------------------------------------------------------------------
     Shared pieces
     ------------------------------------------------------------------------ */
  const pageHead = (title, sub, actions = '') => `
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">${title}</h1>
        ${sub ? `<p class="mt-1 text-slate-600">${sub}</p>` : ''}
      </div>
      ${actions ? `<div class="flex flex-wrap gap-2">${actions}</div>` : ''}
    </div>`;

  const newOrderBtn = `<a href="quote.html?from=portal" class="btn btn-primary btn-sm">${icon('plus', 'h-4 w-4')} New order</a>`;

  function projectTable(list, compact = false) {
    if (!list.length) {
      return `<div class="px-6 py-16 text-center">
        <span class="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">${icon('search', 'h-6 w-6')}</span>
        <p class="mt-4 font-semibold text-navy-900">No projects found</p>
        <p class="mt-1 text-sm text-slate-500">Try a different filter or search term.</p>
      </div>`;
    }
    return `
      <div class="hidden overflow-x-auto md:block">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" class="px-5 py-3">Project</th>
              <th scope="col" class="px-3 py-3">Location</th>
              ${compact ? '' : '<th scope="col" class="hidden px-3 py-3 xl:table-cell">Type</th><th scope="col" class="hidden px-3 py-3 xl:table-cell">System</th>'}
              <th scope="col" class="px-3 py-3">Status</th>
              <th scope="col" class="px-3 py-3">Updated</th>
              <th scope="col" class="px-5 py-3"><span class="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${list.map((p) => `
            <tr class="table-row-link" data-href="#project/${p.id}">
              <td class="px-5 py-3.5">
                <a href="#project/${p.id}" class="hit font-semibold text-navy-900 transition hover:text-brand-700">${escapeHtml(p.customer)}</a>
                <p class="text-xs text-slate-500">${p.id}${p.isNew ? ' · <span class="font-semibold text-brand-700">New</span>' : ''}</p>
              </td>
              <td class="px-3 py-3.5 text-slate-600">${escapeHtml(p.city)}</td>
              ${compact ? '' : `<td class="hidden px-3 py-3.5 text-slate-600 xl:table-cell">${p.type}</td><td class="hidden px-3 py-3.5 text-slate-600 xl:table-cell">${fmtKw(p.kw)}</td>`}
              <td class="px-3 py-3.5"><span class="badge ${S[p.status].badge}">${S[p.status].label}</span></td>
              <td class="whitespace-nowrap px-3 py-3.5 text-slate-500">${ago(p.updatedHrs)}</td>
              <td class="px-5 py-3.5 text-right text-slate-400">${icon('chevron-right', 'ml-auto h-4 w-4')}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <ul class="divide-y divide-slate-100 md:hidden">
        ${list.map((p) => `
        <li><a href="#project/${p.id}" class="flex items-center gap-3 px-4 py-4 transition hover:bg-slate-50">
          <span class="min-w-0 flex-1">
            <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span class="min-w-0 truncate font-semibold text-navy-900">${escapeHtml(p.customer)}</span>
              <span class="badge ${S[p.status].badge}">${S[p.status].label}</span>
            </span>
            <span class="mt-1 block text-sm text-slate-500"><span class="whitespace-nowrap">${p.id}</span> · <span class="whitespace-nowrap">${escapeHtml(p.city)}</span> · <span class="whitespace-nowrap">${fmtKw(p.kw)}</span></span>
            <span class="mt-1 flex items-center gap-1.5 text-xs text-slate-400">${icon('clock', 'h-3.5 w-3.5')} Updated ${ago(p.updatedHrs)}${p.isNew ? ' · <span class="font-semibold text-brand-700">New</span>' : ''}</span>
          </span>
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50 text-slate-500" aria-hidden="true">${icon('chevron-right', 'h-5 w-5')}</span>
        </a></li>`).join('')}
      </ul>`;
  }

  /* ------------------------------------------------------------------------
     VIEW: Overview
     ------------------------------------------------------------------------ */
  function viewOverview() {
    const active = projects.filter((p) => p.status !== 'approved').length;
    const inReview = projects.filter((p) => p.status === 'pe-review' || p.status === 'submitted').length;
    const approved = projects.filter((p) => p.status === 'approved').length;
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const today = new Date().toLocaleDateString('en-PK', { weekday: 'long', month: 'long', day: 'numeric' });
    const c = counts();
    const attention = projects.filter((p) => p.attention);
    const events = projects
      .flatMap((p) => p.times.map((t, i) => (t === null || i === 0 ? null : { p, i, hrs: t })).filter(Boolean))
      .sort((a, b) => a.hrs - b.hrs).slice(0, 5);

    const kpi = (label, value, ic, sub, href) => `
      <a href="${href}" class="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft">
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm font-medium text-slate-500">${label}</p>
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-700">${icon(ic, 'h-[18px] w-[18px]')}</span>
        </div>
        <p class="mt-3 font-display text-3xl font-bold tracking-tight text-navy-900">${value}</p>
        <p class="mt-1 text-xs text-slate-500">${sub}</p>
      </a>`;

    view.innerHTML = `
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-sm text-slate-500">${today}</p>
          <h1 class="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">${greeting}, ${escapeHtml(firstName)}</h1>
          <p class="mt-1 text-slate-600">Here’s where your projects stand today.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <a href="#documents" class="btn btn-secondary btn-sm">${icon('upload', 'h-4 w-4')} Upload files</a>
          ${newOrderBtn}
        </div>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        ${kpi('Active projects', active, 'layers', 'In design, review or approval', '#projects?filter=active')}
        ${kpi('In review', inReview, 'clock', 'With our engineer or the DISCO', '#projects?filter=review')}
        ${kpi('Approved', approved, 'badge-check', 'Net metering approved', '#projects?filter=approved')}
        ${kpi('Avg. turnaround', `${P.avgTurnaroundHrs} h`, 'zap', 'Designs, last 30 days', '#projects')}
      </div>

      ${card(`
        <div class="flex items-center justify-between gap-3">
          <h2 class="font-display text-lg font-bold text-navy-900">Project pipeline</h2>
          <a href="#projects" class="hit text-sm font-semibold text-brand-700 hover:text-brand-800">View all</a>
        </div>
        <div class="mt-5 flex h-3 gap-0.5" role="img" aria-label="Pipeline: ${ORDER.map((k, i) => `${c[i]} ${S[k].label}`).join(', ')}">
          ${ORDER.map((k, i) => (c[i] ? `<div class="seg relative h-full ${S[k].seg} first:rounded-l-[4px] last:rounded-r-[4px]" style="flex: ${c[i]} 1 0%" tabindex="0" aria-label="${S[k].label}: ${c[i]} projects"><span class="chart-tip">${S[k].label}: ${c[i]}</span></div>` : '')).join('')}
        </div>
        <ul class="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          ${ORDER.map((k, i) => `
          <li><a href="#projects?filter=${k}" class="flex items-center gap-2.5 rounded-lg py-1 text-sm transition hover:text-navy-900 max-lg:min-h-[44px]">
            <span class="h-2.5 w-2.5 shrink-0 rounded-sm ${S[k].seg}"></span>
            <span class="text-slate-600">${S[k].label}</span>
            <span class="ml-auto font-display font-bold text-navy-900">${c[i]}</span>
          </a></li>`).join('')}
        </ul>`, 'mt-6 p-5 sm:p-6')}

      <div class="mt-6 grid gap-6 xl:grid-cols-3">
        ${card(`
          <div class="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <h2 class="font-display text-lg font-bold text-navy-900">Recent projects</h2>
            <a href="#projects" class="hit text-sm font-semibold text-brand-700 hover:text-brand-800">View all</a>
          </div>
          ${projectTable(projects.slice(0, 6), true)}`, 'overflow-hidden xl:col-span-2')}

        <div class="space-y-6">
          ${card(`
            <div class="border-b border-slate-100 px-5 py-4"><h2 class="font-display text-lg font-bold text-navy-900">Needs your attention</h2></div>
            <ul class="divide-y divide-slate-100">
              ${attention.length ? attention.map((p) => `
              <li class="flex items-start gap-3 px-5 py-4">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sun-50 text-sun-700">${icon('alert', 'h-4 w-4')}</span>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-semibold text-navy-900">${escapeHtml(p.customer)} <span class="font-normal text-slate-400">· ${p.id}</span></p>
                  <p class="mt-0.5 text-sm text-slate-600">${escapeHtml(p.attention)}</p>
                  <a href="#project/${p.id}" class="hit mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">Respond ${icon('arrow-right', 'h-3.5 w-3.5')}</a>
                </div>
              </li>`).join('') : `<li class="px-5 py-6 text-sm text-slate-500">${icon('check-circle', 'mr-2 inline h-4 w-4 text-brand-600')}You’re all caught up.</li>`}
            </ul>`)}

          ${card(`
            <div class="border-b border-slate-100 px-5 py-4"><h2 class="font-display text-lg font-bold text-navy-900">Recent activity</h2></div>
            <ul class="space-y-4 px-5 py-5">
              ${events.map((ev) => `
              <li class="flex gap-3">
                <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full ${ev.i === 5 ? 'bg-brand-600' : 'bg-slate-300'}"></span>
                <div class="min-w-0">
                  <p class="text-sm text-slate-700"><a href="#project/${ev.p.id}" class="hit font-semibold text-navy-900 hover:text-brand-700">${ev.p.id}</a> ${STAGE_EVENT[ev.i](ev.p)}</p>
                  <p class="text-xs text-slate-400">${ago(ev.hrs)}</p>
                </div>
              </li>`).join('')}
            </ul>`)}
        </div>
      </div>`;
  }

  const STAGE_EVENT = [
    () => 'order received',
    () => 'design completed',
    () => 'passed quality check',
    () => 'engineer stamped',
    (p) => `submitted to ${escapeHtml(p.disco)}`,
    (p) => `approved by ${escapeHtml(p.disco)}`,
  ];

  /* ------------------------------------------------------------------------
     VIEW: Projects (filters + search)
     ------------------------------------------------------------------------ */
  function viewProjects(query) {
    const params = new URLSearchParams(query || '');
    let filter = params.get('filter') || 'all';
    let q = params.get('q') || '';
    const c = counts();
    const FILTERS = [['all', 'All', projects.length], ...ORDER.map((k, i) => [k, S[k].label, c[i]])];
    const SPECIAL = { active: 'Active projects', review: 'In review (engineer or DISCO)' };
    if (search && search.value !== q) search.value = q;

    view.innerHTML = `
      ${pageHead('Projects', `${projects.length} projects in your workspace`, newOrderBtn)}
      <section class="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div class="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div class="no-scrollbar scroll-hint -mx-1 flex gap-1 overflow-x-auto px-1" role="group" aria-label="Filter by status" data-scroll-hint>
            ${FILTERS.map(([key, label, n]) => `
            <button type="button" class="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition lg:min-h-[40px]" data-filter="${key}" aria-pressed="false">
              ${label} <span class="rounded-full px-1.5 py-0.5 text-xs" data-count>${n}</span>
            </button>`).join('')}
          </div>
          <div class="relative lg:w-72">
            <label for="project-search" class="sr-only">Search projects</label>
            ${icon('search', 'pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400')}
            <input id="project-search" type="search" autocomplete="off" class="input min-h-[44px] py-2 pl-10 text-sm lg:min-h-[42px]" placeholder="Search name, ID or city" value="${escapeHtml(q)}">
          </div>
        </div>
        <div id="special-filter" class="hidden items-center justify-between gap-3 border-b border-slate-100 bg-brand-50/60 px-5 py-2.5 text-sm"></div>
        <div id="project-list" aria-live="polite"></div>
      </section>`;

    const match = (p) => {
      const statusOk = filter === 'all' || p.status === filter
        || (filter === 'active' && p.status !== 'approved')
        || (filter === 'review' && (p.status === 'pe-review' || p.status === 'submitted'));
      const text = `${p.customer} ${p.id} ${p.city} ${p.province} ${p.address} ${p.disco}`.toLowerCase();
      return statusOk && (!q || text.includes(q.toLowerCase()));
    };

    function render() {
      $$('[data-filter]', view).forEach((b) => {
        const on = b.dataset.filter === filter;
        b.setAttribute('aria-pressed', String(on));
        b.className = `inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition lg:min-h-[40px] ${on ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`;
        $('[data-count]', b).className = `rounded-full px-1.5 py-0.5 text-xs ${on ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'}`;
      });
      const special = $('#special-filter');
      if (SPECIAL[filter]) {
        special.classList.remove('hidden'); special.classList.add('flex');
        special.innerHTML = `<span class="font-medium text-brand-800">Showing: ${SPECIAL[filter]}</span><button type="button" class="font-semibold text-brand-700 hover:text-brand-800" data-filter-clear>Clear</button>`;
      } else {
        special.classList.add('hidden'); special.classList.remove('flex');
      }
      $('#project-list').innerHTML = projectTable(projects.filter(match));
    }

    $$('[data-filter]', view).forEach((btn) => btn.addEventListener('click', () => { filter = btn.dataset.filter; render(); }));
    $('#special-filter').addEventListener('click', (e) => { if (e.target.closest('[data-filter-clear]')) { filter = 'all'; render(); } });
    $('#project-search').addEventListener('input', (e) => { q = e.target.value.trim(); render(); });
    render();
  }

  /* ------------------------------------------------------------------------
     VIEW: Project detail
     ------------------------------------------------------------------------ */
  const STAGE_DESC = [
    () => 'Files received and checked by our intake team.',
    () => 'Design drafted to your DISCO’s requirements.',
    () => 'A second engineer reviews every calc and detail.',
    () => 'Structural and electrical review and engineer stamps.',
    (p) => `Net metering file submitted to ${escapeHtml(p.disco)}.`,
    (p, current) => (current ? 'DISCO review in progress, typically 30–60 days.' : `Net metering approved by ${escapeHtml(p.disco)}.`),
  ];
  const ACTIVITY_TEXT = [
    () => 'Order received.',
    () => 'Finished the design and drafting.',
    () => 'The design passed quality check.',
    () => 'Reviewed and engineer stamped the design.',
    (p) => `Submitted the net metering file to ${escapeHtml(p.disco)}.`,
    (p) => `Net metering approved by ${escapeHtml(p.disco)}.`,
  ];
  // What's happening now, for each stage that can be in progress
  const NOW_LABEL = ['Reviewing your files', 'Design & drafting', 'Quality check', 'Engineer review & stamp', 'Submitting to the DISCO', 'Waiting for DISCO approval'];
  const PM_NOTE = {
    drawing: () => 'Design is underway. Expect your design within 24 hours.',
    'pe-review': () => 'Your design passed QC and is with our engineer for stamping.',
    submitted: (p) => `Submitted to ${escapeHtml(p.disco)}. We’re following up every week and will flag any objections right away.`,
    approved: () => 'Great news: your net metering is approved! The stamped design and approval letter are in Documents.',
  };

  function docRow(d, showProject = false) {
    const ours = d.by === 'GreenSol';
    return `
      <li class="flex items-center gap-3 px-5 py-3.5">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl ${ours ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-500'}">${icon(d.kind === 'zip' ? 'archive' : d.kind === 'img' ? 'image' : 'file-text', 'h-5 w-5')}</span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-navy-900">${escapeHtml(d.name)}</p>
          <p class="truncate text-xs text-slate-500">${showProject ? `<a href="#project/${d.project}" class="hit font-medium text-slate-600 hover:text-brand-700">${d.project}</a> · ` : ''}${d.size} · ${ours ? 'From GreenSol' : 'Uploaded by you'} · ${ago(d.hrs)}</p>
        </div>
        <button type="button" class="touch-target grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 sm:h-10 sm:w-10" data-download="${escapeHtml(d.name)}" aria-label="Download ${escapeHtml(d.name)}">${icon('download', 'h-4 w-4')}</button>
      </li>`;
  }

  function viewProject(id) {
    const p = byId(id);
    if (!p) {
      view.innerHTML = `${card(`<div class="px-6 py-16 text-center"><p class="font-display text-xl font-bold text-navy-900">Project not found</p><p class="mt-2 text-slate-500">It may have been archived.</p><a href="#projects" class="btn btn-primary mt-6">Back to projects</a></div>`)}`;
      return;
    }
    const st = S[p.status];
    const extraDocs = session.get(`gs_docs_${p.id}`, []);
    const comments = session.get(`gs_comments_${p.id}`, []);
    const docs = [...extraDocs.map((d) => ({ ...d, hrs: (NOW - d.at) / HOUR })), ...p.docs];
    const latestSet = p.docs.find((d) => d.name.startsWith('Solar design'));
    const next = p.done < 6 ? NOW_LABEL[p.done] : null;

    const timeline = STAGES.map((label, i) => {
      const done = i < p.done;
      const current = i === p.done;
      const when = done ? fmtDateTime(at(p.times[i])) : current ? `Started ${ago(p.updatedHrs)}` : i === p.done + 1 ? 'Up next' : 'Pending';
      return `
        <li class="relative flex gap-4 pb-7 last:pb-0">
          ${i < STAGES.length - 1 ? `<span class="absolute left-[15px] top-9 h-[calc(100%_-_2.5rem)] w-0.5 ${done ? 'bg-brand-500' : 'bg-slate-200'}" aria-hidden="true"></span>` : ''}
          <span class="relative grid h-8 w-8 shrink-0 place-items-center rounded-full ${done ? 'bg-brand-600 text-white' : current ? 'tl-current bg-sun-500 text-white' : 'bg-slate-100 text-slate-400 ring-1 ring-slate-200'}">
            ${done ? icon('check', 'h-4 w-4') : current ? icon('clock', 'h-4 w-4') : `<span class="text-xs font-bold">${i + 1}</span>`}
          </span>
          <div class="min-w-0 pt-1">
            <p class="flex flex-wrap items-center gap-2 font-semibold ${done || current ? 'text-navy-900' : 'text-slate-400'}">${label}${current ? '<span class="rounded-full bg-sun-50 px-2 py-0.5 text-[11px] font-semibold text-sun-800 ring-1 ring-sun-200">In progress</span>' : ''}${done ? '<span class="sr-only">(completed)</span>' : ''}</p>
            <p class="mt-0.5 text-sm ${done || current ? 'text-slate-500' : 'text-slate-400'}">${STAGE_DESC[i](p, current)}</p>
            <p class="mt-1 text-xs font-medium text-slate-400">${when}</p>
          </div>
        </li>`;
    }).join('');

    const me = { name: user.name, you: true, photo: isDefaultUser ? P.user.photo : null };
    const activity = [
      ...comments.map((m) => ({ who: m.from === 'pm' ? T.pm : me, text: escapeHtml(m.text), hrs: (NOW - m.at) / HOUR })),
      { who: T.pm, text: PM_NOTE[p.status](p), hrs: p.updatedHrs * 0.85 },
      ...p.times.map((t, i) => (t === null || i === 0 ? null : { who: i === 3 ? T.engineer : i === 1 ? T.designer : T.pm, text: ACTIVITY_TEXT[i](p), hrs: t, event: true })).filter(Boolean),
      { who: me, text: 'Placed the order.', hrs: p.createdHrs, event: true },
    ].sort((a, b) => a.hrs - b.hrs);

    const who = (w) => (w.photo ? avatar(w.photo, w.name, 'h-9 w-9') : `<span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-bold text-white">${escapeHtml(initials(w.name))}</span>`);
    const details = [
      ['Project type', p.type], ['System size', `${fmtKw(p.kw)} DC`], ['Modules', p.modules], ['Inverter', p.inverter],
      ['Battery', p.battery || 'None'], ['Roof', p.roof], ['DISCO', p.disco], ['Tariff', p.tariff], ['Ordered', fmtDate(at(p.createdHrs))],
    ];

    view.innerHTML = `
      <a href="#projects" class="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-navy-900 lg:min-h-[40px]">${icon('arrow-left', 'h-4 w-4')} All projects</a>
      <div class="mt-2 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div class="flex flex-wrap items-center gap-3">
            <h1 class="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">${escapeHtml(p.customer)}</h1>
            <span class="badge ${st.badge}">${st.label}</span>
          </div>
          <p class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
            <span class="font-semibold text-slate-600">${p.id}</span>
            <span class="inline-flex items-center gap-1.5">${icon('map-pin', 'h-4 w-4')} ${[p.address, p.city, p.province].filter(Boolean).map(escapeHtml).join(', ')}</span>
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn btn-secondary btn-sm max-sm:flex-1" data-action="message">${icon('message-square', 'h-4 w-4')} Message team</button>
          <button type="button" class="btn btn-secondary btn-sm max-sm:flex-1" data-action="revision">${icon('file-check', 'h-4 w-4')} Request revision</button>
          ${latestSet ? `<button type="button" class="btn btn-primary btn-sm max-sm:w-full" data-download="${escapeHtml(latestSet.name)}">${icon('download', 'h-4 w-4')} Download design</button>` : ''}
        </div>
      </div>

      ${card(`
        <div class="flex items-center justify-between gap-3 text-sm">
          <p class="font-semibold text-navy-900">Overall progress</p>
          <p class="font-display font-bold text-navy-900">${st.progress}%</p>
        </div>
        <div class="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Project progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${st.progress}">
          <div class="h-full rounded-full bg-gradient-to-r from-brand-700 to-brand-500" style="width: ${st.progress}%"></div>
        </div>
        <p class="mt-2 text-xs text-slate-500">${next ? `Now: <span class="font-semibold text-slate-700">${next}</span>` : 'All steps complete. Ready to install.'}</p>`, 'mt-6 p-5')}

      <div class="mt-6 grid gap-6 xl:grid-cols-3">
        <div class="space-y-6 xl:col-span-2">
          ${card(`
            <div class="border-b border-slate-100 px-5 py-4"><h2 class="font-display text-lg font-bold text-navy-900">Progress timeline</h2></div>
            <ol class="px-5 py-6">${timeline}</ol>`)}

          ${card(`
            <div class="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <h2 class="font-display text-lg font-bold text-navy-900">Documents <span class="ml-1 text-sm font-medium text-slate-400">${docs.length}</span></h2>
              <label class="btn btn-secondary btn-sm cursor-pointer">${icon('upload', 'h-4 w-4')} Upload<input type="file" multiple class="sr-only" data-upload="${p.id}"></label>
            </div>
            <ul class="divide-y divide-slate-100">${docs.map((d) => docRow(d)).join('')}</ul>`)}

          ${card(`
            <div class="border-b border-slate-100 px-5 py-4"><h2 class="font-display text-lg font-bold text-navy-900">Activity &amp; messages</h2></div>
            <ul class="space-y-5 px-5 py-5" aria-live="polite">
              ${activity.map((a) => `
              <li class="flex gap-3">
                ${who(a.who)}
                <div class="min-w-0 flex-1">
                  <p class="text-sm"><span class="font-semibold text-navy-900">${a.who.you ? 'You' : escapeHtml(a.who.name)}</span> <span class="text-slate-400">· ${ago(a.hrs)}</span></p>
                  <p class="mt-0.5 text-sm ${a.event ? 'text-slate-500' : 'rounded-2xl rounded-tl-sm bg-slate-50 px-3.5 py-2.5 text-slate-700'}">${a.text}</p>
                </div>
              </li>`).join('')}
            </ul>
            <form class="flex gap-2 border-t border-slate-100 p-4" data-comment="${p.id}">
              <label for="comment-input" class="sr-only">Message your project team</label>
              <input id="comment-input" class="input min-h-[44px] flex-1 text-sm" autocomplete="off" placeholder="Message your project team…">
              <button type="submit" class="btn btn-primary btn-sm">${icon('send', 'h-4 w-4')}<span class="hidden sm:inline">Send</span></button>
            </form>`)}
        </div>

        <div class="space-y-6">
          ${card(`
            <div class="border-b border-slate-100 px-5 py-4"><h2 class="font-display text-lg font-bold text-navy-900">Project details</h2></div>
            <dl class="divide-y divide-slate-100 px-5">
              ${details.map(([k, v]) => `<div class="flex items-start justify-between gap-4 py-3 text-sm"><dt class="shrink-0 text-slate-500">${k}</dt><dd class="text-right font-medium text-navy-900">${escapeHtml(v)}</dd></div>`).join('')}
            </dl>
            <div class="border-t border-slate-100 px-5 py-4">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Services</p>
              <ul class="mt-2 flex flex-wrap gap-1.5">${(p.services || []).map((s) => `<li class="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800 ring-1 ring-brand-100">${escapeHtml(s)}</li>`).join('')}</ul>
            </div>`)}

          ${card(`
            <div class="border-b border-slate-100 px-5 py-4"><h2 class="font-display text-lg font-bold text-navy-900">Your team</h2></div>
            <ul class="space-y-4 px-5 py-5">
              ${[T.pm, T.designer, T.engineer].map((m) => `
              <li class="flex items-center gap-3">${avatar(m.photo, m.name, 'h-10 w-10')}<div class="min-w-0"><p class="truncate text-sm font-semibold text-navy-900">${m.name}</p><p class="text-xs text-slate-500">${m.role}</p></div></li>`).join('')}
            </ul>
            <div class="grid grid-cols-2 gap-2 border-t border-slate-100 p-4">
              <a href="${waLink(`Hi ${T.pm.name.split(' ')[0]}, question about ${p.id} (${p.customer}).`)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">${icon('whatsapp', 'h-4 w-4 text-[#1DA851]')} WhatsApp</a>
              <button type="button" class="btn btn-secondary btn-sm" data-book-call>${icon('calendar', 'h-4 w-4 text-brand-700')} Call</button>
            </div>`)}
        </div>
      </div>`;
  }

  // Project actions (delegated, survive re-renders)
  view.addEventListener('click', (e) => {
    const dl = e.target.closest('[data-download]');
    if (dl) { toast(`Demo portal: “${escapeHtml(dl.dataset.download)}” would download now.`, 'info'); return; }
    const action = e.target.closest('[data-action]');
    if (!action) return;
    if (action.dataset.action === 'message') {
      const input = $('#comment-input');
      if (input) { input.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => input.focus(), 300); }
    }
    if (action.dataset.action === 'revision') openRevision();
  });

  view.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-comment]');
    if (!form) return;
    e.preventDefault();
    const input = $('input', form);
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    const id = form.dataset.comment;
    const list = session.get(`gs_comments_${id}`, []);
    list.push({ from: 'you', text, at: Date.now() });
    session.set(`gs_comments_${id}`, list);
    viewProject(id); hydrate(view);
    setTimeout(() => {
      const again = session.get(`gs_comments_${id}`, []);
      again.push({ from: 'pm', text: `Thanks, ${firstName}! I’m on it and will update you shortly.`, at: Date.now() });
      session.set(`gs_comments_${id}`, again);
      if (location.hash === `#project/${id}`) { viewProject(id); hydrate(view); }
      toast(`${T.pm.name.split(' ')[0]} replied to your message.`);
    }, 2200);
  });

  view.addEventListener('change', (e) => {
    const input = e.target.closest('[data-upload]');
    if (!input || !input.files.length) return;
    const id = input.dataset.upload;
    const list = session.get(`gs_docs_${id}`, []);
    Array.from(input.files).forEach((f) => list.unshift({
      name: f.name,
      size: f.size >= 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`,
      by: 'You', at: Date.now(), kind: f.type.startsWith('image/') ? 'img' : 'pdf', project: id,
    }));
    session.set(`gs_docs_${id}`, list);
    toast(`${input.files.length} file${input.files.length > 1 ? 's' : ''} uploaded to ${id}.`);
    if (location.hash === `#project/${id}`) { viewProject(id); hydrate(view); } else route();
  });

  function openRevision() {
    let modal = $('#revision-modal');
    if (!modal) {
      document.body.insertAdjacentHTML('beforeend', `
        <div id="revision-modal" class="modal fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="rev-title" hidden>
          <div class="absolute inset-0 bg-navy-950/50 backdrop-blur-sm" data-modal-close></div>
          <div class="modal-panel relative w-full rounded-t-3xl bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-lift sm:max-w-lg sm:rounded-3xl sm:p-8">
            <button type="button" class="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-xl text-slate-500 hover:bg-slate-100" aria-label="Close" data-modal-close>${icon('x', 'h-5 w-5')}</button>
            <h2 id="rev-title" class="font-display text-xl font-bold text-navy-900">Request a revision</h2>
            <p class="mt-1.5 text-sm text-slate-600">Tell us what to change. Revisions for DISCO objections are free.</p>
            <form class="mt-6 space-y-4" data-revision-form novalidate>
              <div class="field">
                <label for="rev-type" class="field-label">What needs to change?</label>
                <select id="rev-type" class="input"><option>DISCO objections</option><option>Layout or equipment change</option><option>Society or NOC requirement</option><option>Something else</option></select>
              </div>
              <div class="field">
                <label for="rev-notes" class="field-label">Details</label>
                <textarea id="rev-notes" class="input" rows="4" placeholder="For example: move the array to the south side of the roof and switch to a 10 kW hybrid inverter." data-autofocus></textarea>
                <p class="field-error"></p>
              </div>
              <button type="submit" class="btn btn-primary btn-lg w-full">Send request ${icon('send', 'h-4 w-4')}</button>
            </form>
          </div>
        </div>`);
      modal = $('#revision-modal');
      $('[data-revision-form]', modal).addEventListener('submit', (e) => {
        e.preventDefault();
        const notes = $('#rev-notes');
        if (notes.value.trim().length < 5) { window.GS.setFieldError(notes, 'Please add a few details.'); notes.focus(); return; }
        window.GS.setFieldError(notes, '');
        notes.value = '';
        closeModal(modal);
        toast('Revision request sent. Your project manager will confirm shortly.');
      });
    }
    openModal(modal);
  }

  /* ------------------------------------------------------------------------
     VIEW: Documents
     ------------------------------------------------------------------------ */
  function viewDocuments(query) {
    const params = new URLSearchParams(query || '');
    let filter = params.get('from') || 'all';
    const all = projects.flatMap((p) => [
      ...session.get(`gs_docs_${p.id}`, []).map((d) => ({ ...d, hrs: (NOW - d.at) / HOUR })),
      ...p.docs,
    ]).sort((a, b) => a.hrs - b.hrs);

    view.innerHTML = `
      ${pageHead('Documents', 'Every file for every project, in one place.', `<label class="btn btn-primary btn-sm cursor-pointer">${icon('upload', 'h-4 w-4')} Upload files<input type="file" multiple class="sr-only" data-upload="${projects[0].id}"></label>`)}
      <section class="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div class="flex flex-wrap gap-1" role="group" aria-label="Filter documents">
            ${[['all', 'All files'], ['GreenSol', 'From GreenSol'], ['You', 'Uploaded by you']].map(([k, l]) => `<button type="button" class="inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold transition lg:min-h-[40px]" data-doc-filter="${k}" aria-pressed="false">${l}</button>`).join('')}
          </div>
          <p class="text-sm text-slate-500" id="doc-count"></p>
        </div>
        <ul id="doc-list" class="divide-y divide-slate-100"></ul>
      </section>
      <p class="mt-4 text-sm text-slate-500">Uploads from this page go to your most recent project. Open a project to upload to it directly.</p>`;

    function render() {
      $$('[data-doc-filter]', view).forEach((b) => {
        const on = b.dataset.docFilter === filter;
        b.setAttribute('aria-pressed', String(on));
        b.className = `inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold transition lg:min-h-[40px] ${on ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`;
      });
      const list = all.filter((d) => filter === 'all' || d.by === filter);
      $('#doc-count').textContent = `${list.length} file${list.length === 1 ? '' : 's'}`;
      $('#doc-list').innerHTML = list.map((d) => docRow(d, true)).join('');
    }
    $$('[data-doc-filter]', view).forEach((b) => b.addEventListener('click', () => { filter = b.dataset.docFilter; render(); }));
    render();
  }

  /* ------------------------------------------------------------------------
     VIEW: Billing
     ------------------------------------------------------------------------ */
  function viewBilling() {
    const paidIds = session.get('gs_paid', []);
    const invoices = P.invoices.map((inv) => ({ ...inv, status: paidIds.includes(inv.id) ? 'paid' : inv.status }));
    const due = invoices.filter((i) => i.status === 'due');
    const dueTotal = due.reduce((s, i) => s + i.amount, 0);
    const paid30 = invoices.filter((i) => i.status === 'paid' && i.daysAgo <= 30).reduce((s, i) => s + i.amount, 0);
    const billedProjects = invoices.filter((i) => i.daysAgo <= 30).reduce((s, i) => s + i.projects, 0);
    const tile = (label, value, sub, ic) => `
      <div class="rounded-2xl border border-slate-200 bg-white p-5">
        <div class="flex items-center justify-between"><p class="text-sm font-medium text-slate-500">${label}</p><span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-700">${icon(ic, 'h-[18px] w-[18px]')}</span></div>
        <p class="mt-3 font-display text-3xl font-bold tracking-tight text-navy-900">${value}</p>
        <p class="mt-1 text-xs text-slate-500">${sub}</p>
      </div>`;

    view.innerHTML = `
      ${pageHead('Billing', 'Invoices are sent weekly. Pay by bank transfer, JazzCash or Easypaisa.')}
      <div class="mt-6 grid gap-4 sm:grid-cols-3">
        ${tile('Balance due', money(dueTotal), dueTotal ? 'Due within 7 days of invoice' : 'Nothing due. Thank you!', 'receipt')}
        ${tile('Paid, last 30 days', money(paid30), `${invoices.filter((i) => i.status === 'paid').length} invoices paid`, 'check-circle')}
        ${tile('Projects billed', billedProjects, 'Last 30 days', 'folder')}
      </div>
      <div class="mt-6 grid gap-6 xl:grid-cols-3">
        ${card(`
          <div class="border-b border-slate-100 px-5 py-4"><h2 class="font-display text-lg font-bold text-navy-900">Invoices</h2></div>
          <ul class="divide-y divide-slate-100 md:hidden">
            ${invoices.map((inv) => `
            <li class="flex items-center gap-3 px-4 py-4">
              <div class="min-w-0 flex-1">
                <p class="flex flex-wrap items-center gap-2"><span class="font-semibold text-navy-900">${inv.id}</span><span class="badge ${inv.status === 'paid' ? 'badge-paid' : 'badge-due'}">${inv.status === 'paid' ? 'Paid' : 'Due'}</span></p>
                <p class="mt-1 text-sm text-slate-500">${fmtDate(new Date(NOW - inv.daysAgo * 24 * HOUR))} · ${inv.projects} projects</p>
                <p class="mt-1 font-display text-lg font-bold text-navy-900">${money(inv.amount)}</p>
              </div>
              ${inv.status === 'due' ? `<button type="button" class="btn btn-primary btn-sm shrink-0" data-pay="${inv.id}">Pay now</button>` : `<button type="button" class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50 text-slate-600 hover:text-navy-900" data-download="${inv.id}.pdf" aria-label="Download ${inv.id} PDF">${icon('download', 'h-5 w-5')}</button>`}
            </li>`).join('')}
          </ul>
          <div class="hidden overflow-x-auto md:block">
            <table class="w-full text-left text-sm">
              <thead class="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr><th scope="col" class="px-5 py-3">Invoice</th><th scope="col" class="px-3 py-3">Date</th><th scope="col" class="px-3 py-3">Projects</th><th scope="col" class="px-3 py-3 text-right">Amount</th><th scope="col" class="px-3 py-3">Status</th><th scope="col" class="px-5 py-3"><span class="sr-only">Actions</span></th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${invoices.map((inv) => `
                <tr>
                  <td class="whitespace-nowrap px-5 py-3.5 font-semibold text-navy-900">${inv.id}</td>
                  <td class="whitespace-nowrap px-3 py-3.5 text-slate-600">${fmtDate(new Date(NOW - inv.daysAgo * 24 * HOUR))}</td>
                  <td class="px-3 py-3.5 text-slate-600">${inv.projects}</td>
                  <td class="whitespace-nowrap px-3 py-3.5 text-right font-semibold text-navy-900">${money(inv.amount)}</td>
                  <td class="px-3 py-3.5"><span class="badge ${inv.status === 'paid' ? 'badge-paid' : 'badge-due'}">${inv.status === 'paid' ? 'Paid' : 'Due'}</span></td>
                  <td class="whitespace-nowrap px-5 py-3.5 text-right">
                    ${inv.status === 'due' ? `<button type="button" class="btn btn-primary btn-sm" data-pay="${inv.id}">Pay now</button>` : `<button type="button" class="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-slate-600 hover:text-navy-900 lg:min-h-[40px]" data-download="${inv.id}.pdf">${icon('download', 'h-4 w-4')} PDF</button>`}
                  </td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>`, 'overflow-hidden xl:col-span-2')}
        <div class="space-y-6">
          ${card(`
            <h2 class="font-display text-lg font-bold text-navy-900">Payment method</h2>
            <div class="mt-4 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-700 p-5 text-white">
              ${icon('banknote', 'h-8 w-8 text-brand-300')}
              <div><p class="font-semibold">${P.paymentMethod}</p><p class="text-xs text-slate-300">Auto-pay on invoice date</p></div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm mt-4 w-full" data-update-card>Update payment method</button>`, 'p-5')}
          ${card(`
            <h2 class="font-display text-lg font-bold text-navy-900">Volume pricing</h2>
            <p class="mt-1.5 text-sm text-slate-600">You billed ${billedProjects} projects in the last 30 days.</p>
            <a href="pricing.html#calculator" class="hit link-arrow mt-4 text-sm">See volume discounts ${icon('arrow-right', 'h-4 w-4')}</a>`, 'p-5')}
        </div>
      </div>`;

    $$('[data-pay]', view).forEach((b) => b.addEventListener('click', () => {
      b.classList.add('is-loading');
      b.innerHTML = '<span class="spinner"></span>';
      setTimeout(() => {
        session.set('gs_paid', [...session.get('gs_paid', []), b.dataset.pay]);
        toast(`Payment received for ${b.dataset.pay}. Thank you!`);
        viewBilling(); hydrate(view);
      }, 1000);
    }));
    const upd = $('[data-update-card]', view);
    if (upd) upd.addEventListener('click', () => toast('Demo portal: a secure payment form would open here.', 'info'));
  }

  /* ------------------------------------------------------------------------
     VIEW: Support
     ------------------------------------------------------------------------ */
  function viewSupport() {
    view.innerHTML = `
      ${pageHead('Support', `We reply ${D.company.responseTime}, ${D.company.hours.label}.`)}
      <div class="mt-6 grid gap-6 xl:grid-cols-3">
        <div class="space-y-6 xl:col-span-2">
          ${card(`
            <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
              ${avatar(T.pm.photo, T.pm.name, 'h-16 w-16')}
              <div class="flex-1">
                <p class="text-sm text-slate-500">Your project manager</p>
                <p class="font-display text-xl font-bold text-navy-900">${T.pm.name}</p>
                <p class="text-sm text-slate-600">Knows every project in your account.</p>
              </div>
            </div>
            <div class="mt-6 grid gap-3 sm:grid-cols-3">
              <a href="${waLink(`Hi ${T.pm.name.split(' ')[0]}, I need help with my projects.`)}" target="_blank" rel="noopener" class="btn btn-secondary">${icon('whatsapp', 'h-4 w-4 text-[#1DA851]')} WhatsApp</a>
              <a href="tel:${D.company.phoneHref}" class="btn btn-secondary">${icon('phone', 'h-4 w-4 text-brand-700')} ${D.company.phone}</a>
              <button type="button" class="btn btn-primary" data-book-call>${icon('calendar', 'h-4 w-4')} Book a call</button>
            </div>`, 'p-6')}
          ${card(`
            <h2 class="font-display text-lg font-bold text-navy-900">Send a message</h2>
            <form class="mt-5 space-y-4" data-support-form novalidate>
              <div class="field">
                <label for="sup-project" class="field-label">Project (optional)</label>
                <select id="sup-project" class="input"><option value="">General question</option>${projects.map((p) => `<option>${p.id}: ${escapeHtml(p.customer)}</option>`).join('')}</select>
              </div>
              <div class="field">
                <label for="sup-msg" class="field-label">Message</label>
                <textarea id="sup-msg" class="input" rows="4" placeholder="How can we help?"></textarea>
                <p class="field-error"></p>
              </div>
              <button type="submit" class="btn btn-primary">${icon('send', 'h-4 w-4')} Send message</button>
            </form>`, 'p-6')}
        </div>
        <div class="space-y-6">
          ${card(`
            <h2 class="font-display text-lg font-bold text-navy-900">Quick answers</h2>
            <ul class="mt-4 space-y-1">
              ${D.faqs.flatMap((g) => g.items.slice(0, 1)).map((f) => `<li><a href="faq.html" class="flex min-h-[44px] items-center justify-between gap-3 rounded-xl px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">${f.q}${icon('chevron-right', 'h-4 w-4 shrink-0 text-slate-400')}</a></li>`).join('')}
            </ul>
            <a href="faq.html" class="hit link-arrow mt-3 px-3 text-sm">All FAQs ${icon('arrow-right', 'h-4 w-4')}</a>`, 'p-5')}
          ${card(`
            <h2 class="font-display text-lg font-bold text-navy-900">Office hours</h2>
            <p class="mt-2 text-sm text-slate-600">${D.company.hours.label}</p>
            <p class="mt-1 text-sm text-slate-600"><a href="mailto:${D.company.email}" class="hit break-anywhere font-medium text-brand-700 hover:text-brand-800">${D.company.email}</a></p>`, 'p-5')}
        </div>
      </div>`;

    $('[data-support-form]', view).addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = $('#sup-msg');
      if (msg.value.trim().length < 5) { window.GS.setFieldError(msg, 'Please write a short message.'); msg.focus(); return; }
      window.GS.setFieldError(msg, '');
      e.target.reset();
      toast(`Message sent. ${T.pm.name.split(' ')[0]} will reply ${D.company.responseTime}.`);
    });
  }

  /* ------------------------------------------------------------------------
     VIEW: Settings
     ------------------------------------------------------------------------ */
  function viewSettings() {
    const prefs = session.get('gs_prefs', { email: true, whatsapp: true, weekly: false });
    const toggle = (key, label, sub) => `
      <label class="flex cursor-pointer items-center justify-between gap-4 py-4">
        <span><span class="block text-sm font-semibold text-navy-900">${label}</span><span class="text-sm text-slate-500">${sub}</span></span>
        <span class="switch"><input type="checkbox" name="${key}" ${prefs[key] ? 'checked' : ''}><span class="switch-track"></span></span>
      </label>`;
    view.innerHTML = `
      ${pageHead('Settings', 'Manage your profile and notifications.')}
      <form class="mt-6 grid gap-6 xl:grid-cols-3" data-settings-form novalidate>
        ${card(`
          <h2 class="font-display text-lg font-bold text-navy-900">Profile</h2>
          <div class="mt-5 grid gap-5 sm:grid-cols-2">
            <div class="field"><label for="set-name" class="field-label">Full name</label><input id="set-name" name="name" class="input" value="${escapeHtml(user.name)}"><p class="field-error"></p></div>
            <div class="field"><label for="set-email" class="field-label">Email</label><input id="set-email" name="email" type="email" class="input" value="${escapeHtml(user.email)}"><p class="field-error"></p></div>
            <div class="field"><label for="set-company" class="field-label">Company</label><input id="set-company" class="input" value="${escapeHtml(P.user.company)}"></div>
            <div class="field"><label for="set-role" class="field-label">Role</label><input id="set-role" class="input" value="${escapeHtml(P.user.role)}"></div>
          </div>`, 'p-6 xl:col-span-2')}
        ${card(`
          <h2 class="font-display text-lg font-bold text-navy-900">Notifications</h2>
          <div class="mt-2 divide-y divide-slate-100">
            ${toggle('email', 'Email updates', 'Status changes and new documents')}
            ${toggle('whatsapp', 'WhatsApp updates', 'Approvals and urgent questions')}
            ${toggle('weekly', 'Weekly summary', 'Every Monday morning')}
          </div>`, 'p-6')}
        <div class="flex flex-wrap gap-3 xl:col-span-3">
          <button type="submit" class="btn btn-primary">Save changes</button>
          <a href="login.html?logout=1" class="btn btn-secondary">${icon('log-out', 'h-4 w-4')} Sign out</a>
        </div>
      </form>`;

    $('[data-settings-form]', view).addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const name = f.elements.name;
      const email = f.elements.email;
      let ok = true;
      if (name.value.trim().length < 2) { window.GS.setFieldError(name, 'Please enter your name.'); ok = false; } else window.GS.setFieldError(name, '');
      if (!window.GS.isEmail(email.value)) { window.GS.setFieldError(email, 'Enter a valid email address.'); ok = false; } else window.GS.setFieldError(email, '');
      if (!ok) return;
      store.set('gs_portal_user', { ...user, name: name.value.trim(), email: email.value.trim() });
      session.set('gs_prefs', { email: f.elements.email.checked, whatsapp: f.elements.whatsapp.checked, weekly: f.elements.weekly.checked });
      toast('Settings saved.');
      setTimeout(() => location.reload(), 900);
    });
  }

  /* ------------------------------------------------------------------------
     Router
     ------------------------------------------------------------------------ */
  const VIEWS = {
    overview: ['Overview', viewOverview], projects: ['Projects', viewProjects], project: ['Project', viewProject],
    documents: ['Documents', viewDocuments], billing: ['Billing', viewBilling], support: ['Support', viewSupport], settings: ['Settings', viewSettings],
  };
  let firstRoute = true;

  function route(opts) {
    const keepFocus = Boolean(opts && opts.keepFocus);
    const hash = decodeURIComponent(location.hash.slice(1)) || 'overview';
    const [path, query] = hash.split('?');
    const [name, param] = path.split('/');
    const [title, render] = VIEWS[name] || VIEWS.overview;
    render(name === 'project' ? param : query);
    const navKey = name === 'project' ? 'projects' : (VIEWS[name] ? name : 'overview');
    $$('[data-nav]').forEach((a) => {
      const on = a.dataset.nav === navKey;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = `${name === 'project' && param ? param : title} | GreenSol Client Portal`;
    hydrate(view);
    closeSidebar();
    if (!firstRoute && !keepFocus) {
      window.scrollTo(0, 0);
      view.focus({ preventScroll: true });
    }
    firstRoute = false;
  }

  window.addEventListener('hashchange', route);
  route();
})();
