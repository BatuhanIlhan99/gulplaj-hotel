(() => {
  'use strict';
  const carousel = document.querySelector('.review-carousel');
  if (!carousel) return;
  const track = carousel.querySelector('#reviews-track');
  const slides = [...track.children];
  const controls = carousel.querySelector('.review-controls');
  const pages = [...controls.querySelectorAll('.review-page')];
  const pause = controls.querySelector('#review-pause');
  const position = controls.querySelector('#review-position');
  const mobileNav = carousel.querySelector('.review-mobile-nav');
  const range = mobileNav.querySelector('#review-range');
  if (slides.length < 2 || pages.length !== slides.length) return;
  const perPage = slides[0].querySelectorAll('.guest-review').length;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, stopped = reduced.matches, visible = false, hovering = false;
  let timer, gesture;

  function schedule() {
    clearTimeout(timer);
    if (stopped || !visible || document.hidden || hovering) return;
    timer = setTimeout(() => select(index + 1), 24000);
  }

  function setStopped(value) {
    stopped = value;
    const label = stopped ? 'Otomatik geçişi başlat' : 'Otomatik geçişi durdur';
    pause.setAttribute('aria-label', label);
    pause.title = label;
    pause.classList.toggle('is-stopped', stopped);
    position.setAttribute('aria-live', stopped ? 'polite' : 'off');
    schedule();
  }

  function select(n) {
    const next = (n + slides.length) % slides.length;
    // Never hide a focused review link when a keyboard user turns the page.
    if (index !== next && slides[index].contains(document.activeElement)) {
      track.focus({preventScroll: true});
    }
    if (next !== index) track.classList.add('has-changed');
    index = next;
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      slide.setAttribute('aria-hidden', String(i !== index));
      if (i === index) pages[i].setAttribute('aria-current', 'true');
      else pages[i].removeAttribute('aria-current');
    });
    position.textContent = (index + 1) + '. yorum sayfası, toplam ' + slides.length + ' sayfa';
    range.textContent = (index * perPage + 1) + '–' + ((index + 1) * perPage) + ' / ' + (slides.length * perPage);
    schedule();
  }

  function navigate(n) {
    setStopped(true);
    select(n);
  }

  controls.querySelector('#review-prev').addEventListener('click', () => navigate(index - 1));
  controls.querySelector('#review-next').addEventListener('click', () => navigate(index + 1));
  // After the fourth card on a narrow screen, start at the next group's first card.
  function turnFromBottom(direction) {
    navigate(index + direction);
    track.focus({preventScroll: true});
    track.scrollIntoView({block: 'start', behavior: reduced.matches ? 'instant' : 'smooth'});
  }
  mobileNav.querySelector('#review-back').addEventListener('click', () => turnFromBottom(-1));
  mobileNav.querySelector('#review-forward').addEventListener('click', () => turnFromBottom(1));
  pages.forEach((page, i) => page.addEventListener('click', () => navigate(i)));
  pause.addEventListener('click', () => setStopped(!stopped));
  carousel.addEventListener('focusin', event => {
    if (event.target !== pause || pause.matches(':focus-visible')) setStopped(true);
  });
  carousel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const targets = {ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: slides.length - 1};
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    navigate(targets[event.key]);
    if (pages.includes(event.target)) pages[index].focus({preventScroll:true});
  });

  // A vertical drag should keep scrolling the page. Keep taps on the source link intact.
  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) { gesture = null; return; }
    setStopped(true);
    if (event.pointerType === 'mouse' || event.target.closest('a')) return;
    gesture = {id: event.pointerId, x: event.clientX, y: event.clientY};
    track.setPointerCapture(event.pointerId);
  });
  track.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      navigate(index + (dx < 0 ? 1 : -1));
    }
  });
  track.addEventListener('pointercancel', () => { gesture = null; });
  track.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovering = true; schedule(); }
  });
  track.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') { hovering = false; schedule(); }
  });

  // Without JS the four groups stay available in a native horizontal scroller.
  select(0);
  track.classList.add('is-ready');
  controls.hidden = false;
  mobileNav.hidden = false;
  setStopped(stopped);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .45;
      schedule();
    }, {threshold: [0, .45]}).observe(track);
  } else {
    visible = true;
    setStopped(true);
  }
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => { if (reduced.matches) setStopped(true); });
})();
