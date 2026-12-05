/* ==========================================================================
   GreenSol Services: home page motion
   Loaded with `defer` after GSAP + ScrollTrigger (both optional).

   Principles
   - Content is visible by default. Initial "hidden" states are set here by
     GSAP, so if GSAP or this file fails to load, nothing stays hidden.
   - Only transform and opacity are animated. Easing power2/power3.out,
     0.6–1s. Every scroll animation runs once.
   - Phones get shorter, smaller moves; parallax and hover effects are
     desktop only. prefers-reduced-motion shows everything instantly.
   - General scroll reveals (fade + slide up, stagger, image curtain) are the
     shared .reveal system in main.js + styles.css.
   ========================================================================== */
(function () {
  'use strict';

  const GS = window.GS;
  if (!GS || document.body.dataset.page !== 'home') return;
  const { data: D, $, $$, imgUrl } = GS;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = () => window.matchMedia('(max-width: 639.98px)').matches;
  const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches;

  /** Run once main.js has revealed the page (with a safety timeout). */
  function onReady(fn) {
    let done = false;
    const run = () => { if (!done) { done = true; fn(); } };
    if (GS.ready) { run(); return; }
    document.addEventListener('gs:ready', run, { once: true });
    setTimeout(run, 3500);
  }

  /* ------------------------------------------------------------------------
     1. HERO PHOTO CROSSFADE (plain JS + CSS, works without GSAP)
        Slides 2 and 3 load only after the page has finished loading, so the
        first photo gets the bandwidth. Pauses off-screen and in hidden tabs.
     ------------------------------------------------------------------------ */
  (function heroSlides() {
    const slides = $$('.hero-slide');
    const dots = $$('.hero-dots span');
    if (slides.length < 2 || reduce) return;

    const loadDeferred = () => slides.forEach((img) => {
      const key = img.dataset.heroSlide;
      if (!key) return;
      const id = D.images[key] || key;
      img.sizes = '(min-width: 1024px) 46vw, 100vw';
      img.srcset = [700, 1050, 1400].map((w) => `${imgUrl(id, w, Math.round(w * 0.8), '', 80)} ${w}w`).join(', ');
      img.src = imgUrl(id, 1400, 1120, '', 80);
      img.removeAttribute('data-hero-slide');
    });
    const afterLoad = () => setTimeout(loadDeferred, 600);
    if (document.readyState === 'complete') afterLoad(); else window.addEventListener('load', afterLoad, { once: true });

    let index = 0;
    let visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(slides[0].closest('.hero-frame'));
    }
    const show = (next) => {
      const cur = slides[index];
      const nxt = slides[next];
      slides.forEach((s) => s.classList.remove('is-prev'));
      cur.classList.remove('is-active');
      cur.classList.add('is-prev');            // keeps zooming while it fades out
      cur.setAttribute('aria-hidden', 'true');
      nxt.classList.add('is-active');
      nxt.removeAttribute('aria-hidden');
      dots.forEach((d, k) => d.classList.toggle('is-on', k === next));
      index = next;
      setTimeout(() => cur.classList.remove('is-prev'), 1600);
    };
    setInterval(() => {
      if (!visible || document.hidden) return;
      const next = (index + 1) % slides.length;
      const img = slides[next];
      if (img.complete && img.naturalWidth && !img.dataset.fallback) show(next);
    }, 6000);
  })();

  /* ------------------------------------------------------------------------
     From here on: GSAP only. Without it (or with reduced motion) the page
     simply shows its final state.
     ------------------------------------------------------------------------ */
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || reduce) return;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });
  document.body.classList.add('motion-on');

  /* ------------------------------------------------------------------------
     2. HERO INTRO: headline words rise one after another, then the text,
        buttons and highlights; the photo settles in; status chips pop in.
        States are set now (page is still hidden) and play on reveal.
     ------------------------------------------------------------------------ */
  const heroTl = (function heroIntro() {
    const title = $('[data-hero-title]');
    if (!title) return null;
    const small = isSmall();
    const k = small ? 0.6 : 1;     // movement distance factor
    const t = small ? 0.8 : 1;     // duration factor

    // Split the headline into word masks. The highlighted "Fast." (with its
    // drawn underline) moves as one unit without a mask so the line isn't clipped.
    const parts = [];
    Array.from(title.childNodes).forEach((node) => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach((chunk) => {
          if (!chunk) return;
          if (/^\s+$/.test(chunk)) { parts.push(document.createTextNode(' ')); return; }
          const outer = document.createElement('span');
          outer.className = 'hw';
          const inner = document.createElement('span');
          inner.className = 'hw-i';
          inner.textContent = chunk;
          outer.appendChild(inner);
          parts.push(outer);
        });
      } else {
        // Outer inline-block wrapper moves; the original inline span inside
        // keeps its box, so the underline stays exactly where it was.
        const wrap = document.createElement('span');
        wrap.className = 'hw-unit';
        wrap.style.display = 'inline-block';
        wrap.appendChild(node);
        parts.push(wrap);
      }
    });
    title.replaceChildren(...parts);

    const ins = $$('[data-hero-in]');
    const pill = ins[0];
    const para = ins.find((el) => el.tagName === 'P');
    const btns = ins.filter((el) => el.classList.contains('btn'));
    const list = ins.find((el) => el.tagName === 'UL');
    const unit = $('.hw-unit', title);
    const path = $('.underline-sun path', title);
    const media = $('[data-hero-media]');
    const chips = $$('[data-hero-chip]');

    // Buttons and the pill have CSS transitions on transform/opacity; switch
    // those off during the intro so GSAP and CSS don't fight.
    const noTransition = [pill, ...btns].filter(Boolean);
    noTransition.forEach((el) => { el.style.transition = 'none'; });
    if (path) { path.style.animation = 'none'; gsap.set(path, { strokeDashoffset: 320 }); }

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => noTransition.forEach((el) => { el.style.transition = ''; }),
    });
    if (pill) tl.from(pill, { autoAlpha: 0, y: 14 * k, duration: 0.6 * t }, 0);
    tl.from($$('.hw-i', title), { yPercent: 110, duration: 0.9 * t, stagger: 0.075 }, 0.12);
    if (unit) tl.from(unit, { autoAlpha: 0, y: 26 * k, duration: 0.8 * t }, '-=0.55');
    if (path) tl.to(path, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, '-=0.35');
    if (para) tl.from(para, { autoAlpha: 0, y: 20 * k, duration: 0.8 * t }, '-=0.95');
    if (btns.length) tl.from(btns, { autoAlpha: 0, y: 18 * k, duration: 0.7 * t, stagger: 0.09 }, '-=0.6');
    if (list) tl.from(list, { autoAlpha: 0, y: 14 * k, duration: 0.7 * t }, '-=0.5');
    if (media) tl.from(media, { autoAlpha: 0, y: 28 * k, scale: 0.965, duration: 1.1 * t, ease: 'power2.out' }, 0.2);
    if (chips.length) tl.from(chips, { autoAlpha: 0, '--chip-y': `${18 * k}px`, duration: 0.8 * t, stagger: 0.14 }, 0.85);
    return tl;
  })();

  onReady(() => {
    if (heroTl) heroTl.play();
    if (!ScrollTrigger) return;

    /* ----------------------------------------------------------------------
       3. PARALLAX (desktop only, background layers only, small deltas)
       ---------------------------------------------------------------------- */
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const heroLayer = $('[data-parallax="hero"]');
      if (heroLayer) {
        gsap.fromTo(heroLayer, { yPercent: 0 }, {
          yPercent: 5, ease: 'none',
          scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: 0.6 },
        });
      }
      const ctaLayer = $('[data-parallax="cta"]');
      if (ctaLayer) {
        gsap.fromTo(ctaLayer, { yPercent: -6 }, {
          yPercent: 6, ease: 'none',
          scrollTrigger: { trigger: ctaLayer.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        });
      }
    });

    /* ----------------------------------------------------------------------
       4. HOW IT WORKS: the line between the steps draws itself as you scroll
          and each step lights up in turn. Progress only moves forward, so it
          plays once and doesn't rewind when scrolling back up.
       ---------------------------------------------------------------------- */
    const stepsEl = $('#steps');
    const steps = $$('[data-step]', stepsEl || document);
    if (stepsEl && steps.length) {
      const n = steps.length;
      const fillsH = steps.map((li) => $('.step-line-h .step-line-fill', li));
      const fillsV = steps.map((li) => $('.step-line-v .step-line-fill', li));
      let maxP = 0;
      const apply = (p) => {
        if (p <= maxP && maxP > 0) return;
        maxP = Math.max(maxP, p);
        const pos = maxP * (n - 1);
        steps.forEach((li, i) => {
          const v = Math.min(1, Math.max(0, pos - i));
          if (fillsH[i]) gsap.to(fillsH[i], { scaleX: v, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
          if (fillsV[i]) gsap.to(fillsV[i], { scaleY: v, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
          if (maxP > 0 && pos >= i - 0.02) li.classList.add('is-lit');
        });
      };
      ScrollTrigger.create({
        trigger: stepsEl,
        start: () => (isDesktop() ? 'top 72%' : 'top 65%'),
        end: () => (isDesktop() ? 'bottom 62%' : 'bottom 55%'),
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
        onEnter: () => apply(0.001),
      });
    }

    /* ----------------------------------------------------------------------
       5. CLIENT PORTAL: status badges pop in, progress bars fill
       ---------------------------------------------------------------------- */
    const portal = $('[data-portal]');
    if (portal) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: portal, start: 'top 78%', once: true } });
      tl.from($$('[data-progress]', portal), { scaleX: 0, duration: 1, ease: 'power2.out', stagger: 0.08 }, 0.15)
        .from($$('[data-badge]', portal), { autoAlpha: 0, scale: 0.8, duration: 0.55, stagger: 0.08 }, 0.25);
    }

    /* ----------------------------------------------------------------------
       6. WHY US: the 98% approval bar fills when it comes into view
       ---------------------------------------------------------------------- */
    const bar = $('[data-bar]');
    if (bar) {
      gsap.from(bar, { scaleX: 0, duration: 1.4, ease: 'power2.out', delay: 0.3, scrollTrigger: { trigger: bar, start: 'top 92%', once: true } });
    }

    // Positions depend on layout: re-measure once everything has loaded.
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  });
})();
