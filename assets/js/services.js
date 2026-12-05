/* ==========================================================================
   GreenSol Services: Services page
   One section per service, rendered from data.js → services.
   ========================================================================== */
(function () {
  'use strict';

  const { data: D, $, icon, money, imgUrl } = window.GS;

  /* Jump-to chips */
  const chips = $('#service-chips');
  if (chips) {
    chips.innerHTML = D.services.map((s) => `
      <a href="#${s.id}" class="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-navy-900 shadow-sm transition hover:border-brand-300 hover:text-brand-800">
        ${icon(s.icon, 'h-4 w-4 text-brand-700')} ${s.title}
      </a>`).join('');
  }

  /* Service sections (alternating layout) */
  const wrap = $('#service-sections');
  if (!wrap) return;

  wrap.innerHTML = D.services.map((s, i) => {
    const flip = i % 2 === 1;
    const srcset = [600, 900, 1200].map((w) => `${imgUrl(s.image, w, Math.round(w * 0.75))} ${w}w`).join(', ');
    return `
      <section id="${s.id}" class="${flip ? 'bg-mist' : 'bg-white'} py-14 sm:py-20 lg:py-24" aria-labelledby="${s.id}-title">
        <div class="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
          <div class="reveal relative ${flip ? 'lg:order-2' : ''}">
            <div class="aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-slate-100 shadow-lift">
              <img src="${imgUrl(s.image, 1200, 900)}" srcset="${srcset}" sizes="(min-width: 1024px) 45vw, 100vw"
                   alt="${s.alt}" loading="lazy" decoding="async" width="1200" height="900" class="img-fade h-full w-full object-cover">
            </div>
            <div class="absolute -bottom-6 ${flip ? 'right-5 lg:-right-6' : 'left-5 lg:-left-6'} flex items-center gap-3 rounded-2xl bg-white p-3.5 pr-5 shadow-lift ring-1 ring-slate-900/5">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-sun-50 text-sun-700">${icon('clock', 'h-5 w-5')}</span>
              <div>
                <p class="text-xs font-medium text-slate-500">Turnaround</p>
                <p class="font-display text-[15px] font-bold text-navy-900">${s.turnaround}</p>
              </div>
            </div>
          </div>

          <div class="reveal">
            <div class="flex items-center gap-3">
              <span class="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">${icon(s.icon, 'h-6 w-6')}</span>
              <span class="font-display text-sm font-bold tracking-wider text-slate-400">0${i + 1}</span>
            </div>
            <h2 id="${s.id}-title" class="mt-6 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">${s.title}</h2>
            <p class="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">${s.description}</p>
            <ul class="mt-7 grid gap-3.5 sm:grid-cols-2">
              ${s.bullets.map((b) => `
              <li class="flex items-start gap-3 text-base text-slate-700 sm:text-[15px] sm:leading-[1.5]">
                <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">${icon('check', 'h-3.5 w-3.5')}</span>${b}
              </li>`).join('')}
            </ul>
            <div class="mt-8 flex flex-wrap items-center gap-2.5 border-t border-slate-200/80 pt-7">
              <span class="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-navy-900 ring-1 ring-slate-200">${icon('banknote', 'h-4 w-4 text-brand-700')} From ${money(s.priceFrom)} <span class="font-normal text-slate-500">${s.priceUnit}</span></span>
              <span class="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-navy-900 ring-1 ring-slate-200">${icon('map', 'h-4 w-4 text-brand-700')} ${D.stats[3].value}+ cities in Pakistan</span>
            </div>
            <div class="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="quote.html?service=${s.quoteKey}" class="btn btn-primary">Order now ${icon('arrow-right', 'arrow h-4 w-4')}</a>
              <button type="button" class="btn btn-secondary" data-book-call>${icon('calendar', 'h-4 w-4 text-brand-700')} Ask an expert</button>
            </div>
          </div>
        </div>
      </section>`;
  }).join('');
})();
