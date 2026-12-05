/* ==========================================================================
   GreenSol Services: About page
   Stats, story timeline, values, QC steps, team, expertise and badges,
   all rendered from data.js → about.
   ========================================================================== */
(function () {
  'use strict';

  const { data: D, $, icon, imgUrl } = window.GS;
  const A = D.about;
  const put = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };

  // Number on top, label below (dt stays first in the markup for screen readers)
  put('#about-stats', A.stats.map((s) => `
    <div class="flex flex-col-reverse">
      <dt class="mt-1 text-sm leading-snug text-slate-500">${s.label}</dt>
      <dd class="font-display text-3xl font-extrabold tracking-tight text-navy-900">${s.value}</dd>
    </div>`).join(''));

  put('#milestones', A.milestones.map((m, i) => `
    <li class="reveal relative flex gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
      <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl ${i === A.milestones.length - 1 ? 'bg-brand-700 text-white' : 'bg-navy-900 text-white'} font-display text-sm font-bold">${m.year}</span>
      <p class="self-center text-[15px] leading-relaxed text-slate-700">${m.text}</p>
    </li>`).join(''));

  put('#values', A.values.map((v) => `
    <div class="reveal rounded-2xl bg-white/[0.04] p-7 ring-1 ring-white/10">
      <span class="grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-300">${icon(v.icon, 'h-6 w-6')}</span>
      <h3 class="mt-5 font-display text-xl font-bold text-white">${v.title}</h3>
      <p class="mt-2 leading-relaxed text-slate-400">${v.text}</p>
    </div>`).join(''));

  put('#qc-steps', A.qcSteps.map((s, i) => `
    <li class="reveal card card-hover relative p-6">
      <span class="absolute right-5 top-4 font-display text-5xl font-extrabold text-slate-100" aria-hidden="true">0${i + 1}</span>
      <span class="relative grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">${icon(s.icon, 'h-6 w-6')}</span>
      <h3 class="relative mt-6 font-display text-lg font-bold text-navy-900"><span class="sr-only">Step ${i + 1}: </span>${s.title}</h3>
      <p class="relative mt-2 leading-relaxed text-slate-600">${s.text}</p>
    </li>`).join(''));

  put('#team', A.team.map((m) => `
    <article class="reveal card card-hover group overflow-hidden">
      <div class="aspect-[4/4.4] overflow-hidden bg-slate-100">
        <img src="${imgUrl(m.photo, 600, 660, 'crop=faces')}" srcset="${[360, 480, 600].map((w) => `${imgUrl(m.photo, w, Math.round(w * 1.1), 'crop=faces')} ${w}w`).join(', ')}"
             sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 92vw" alt="Portrait of ${m.name}" loading="lazy" decoding="async" width="600" height="660"
             class="img-fade h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]">
      </div>
      <div class="p-5">
        <h3 class="font-display text-lg font-bold text-navy-900">${m.name}</h3>
        <p class="text-sm font-semibold text-brand-700">${m.role}</p>
        <p class="mt-2 text-sm leading-relaxed text-slate-600">${m.bio}</p>
      </div>
    </article>`).join(''));

  put('#expertise', A.expertise.map((x) => `
    <li class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-navy-900 ring-1 ring-slate-200">${icon('check', 'h-4 w-4 text-brand-700')} ${x}</li>`).join(''));

  put('#certs', A.certifications.map((c) => `
    <li class="reveal flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center transition hover:-translate-y-0.5 hover:shadow-soft">
      <span class="relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-navy-900 to-navy-700 text-sun-400 shadow-soft ring-4 ring-slate-100">
        ${icon(c.icon, 'h-7 w-7')}
        <span class="absolute inset-1 rounded-full border border-dashed border-white/25"></span>
      </span>
      <p class="mt-4 font-display text-sm font-bold text-navy-900">${c.title}</p>
      <p class="mt-0.5 text-xs text-slate-500">${c.sub}</p>
      ${c.demo ? '<span class="mt-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Demo</span>' : ''}
    </li>`).join(''));
})();
