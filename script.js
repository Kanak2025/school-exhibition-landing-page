const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createAutoplaySlider(options) {
  const {
    root,
    slides,
    nextButton,
    prevButton,
    pauseButton,
    interval = 4500,
    onChange,
  } = options;
  let current = 0;
  let timer = null;
  let paused = prefersReducedMotion;
  let startX = 0;
  let startY = 0;

  function announce() {
    slides.forEach((slide, index) => {
      const active = index === current;
      slide.classList.toggle(options.activeClass, active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    if (onChange) onChange(current);
  }

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    announce();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }
  function stop() { if (timer) window.clearInterval(timer); timer = null; }
  function play() { stop(); if (!paused && !prefersReducedMotion) timer = window.setInterval(next, interval); }

  nextButton?.addEventListener('click', () => { next(); play(); });
  prevButton?.addEventListener('click', () => { prev(); play(); });
  pauseButton?.addEventListener('click', () => {
    paused = !paused;
    pauseButton.setAttribute('aria-pressed', String(paused));
    pauseButton.textContent = paused ? 'Play' : 'Pause';
    paused ? stop() : play();
  });

  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', play);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', play);
  root.addEventListener('touchstart', (event) => {
    startX = event.changedTouches[0].clientX;
    startY = event.changedTouches[0].clientY;
  }, { passive: true });
  root.addEventListener('touchend', (event) => {
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      dx < 0 ? next() : prev();
      play();
    }
  }, { passive: true });

  announce();
  play();
  return { goTo, next, prev };
}

const dualRoot = document.querySelector('[data-dual-slider]');
if (dualRoot) {
  createAutoplaySlider({
    root: dualRoot,
    slides: Array.from(dualRoot.querySelectorAll('[data-dual-slide]')),
    nextButton: dualRoot.querySelector('[data-dual-next]'),
    prevButton: dualRoot.querySelector('[data-dual-prev]'),
    pauseButton: dualRoot.querySelector('[data-dual-pause]'),
    activeClass: 'hero__slide--active',
    interval: 5200,
  });
}

function setupMobileCardSlider() {
  const root = document.querySelector('[data-card-slider]');
  if (!root) return;
  const track = root.querySelector('[data-card-track]');
  const slides = Array.from(track.children);
  const dots = root.querySelector('[data-card-dots]');
  let current = 0;
  let startX = 0;
  let startY = 0;

  dots.innerHTML = '';
  slides.forEach((_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Show school category ${index + 1}`);
    button.addEventListener('click', () => goTo(index));
    dots.append(button);
  });

  function isMobile() { return window.matchMedia('(max-width: 900px)').matches; }
  function goTo(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    track.style.transform = isMobile() ? `translateX(-${current * 100}%)` : '';
    Array.from(dots.children).forEach((dot, dotIndex) => dot.setAttribute('aria-current', String(dotIndex === current)));
  }

  root.addEventListener('touchstart', (event) => {
    startX = event.changedTouches[0].clientX;
    startY = event.changedTouches[0].clientY;
  }, { passive: true });
  root.addEventListener('touchend', (event) => {
    if (!isMobile()) return;
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy)) goTo(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener('resize', () => goTo(current));
  goTo(0);
}

setupMobileCardSlider();

const exhibitionRoot = document.querySelector('[data-exhibition-slider]');
if (exhibitionRoot) {
  const track = exhibitionRoot.querySelector('[data-exhibition-track]');
  const slides = Array.from(track.children);
  let current = 0;
  let timer = null;
  let startX = 0;
  let startY = 0;

  function visibleCount() {
    if (window.matchMedia('(max-width: 560px)').matches) return 1;
    if (window.matchMedia('(max-width: 900px)').matches) return 2;
    return 4;
  }
  function maxIndex() { return Math.max(0, slides.length - visibleCount()); }
  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex()));
    const basis = 100 / visibleCount();
    track.style.transform = `translateX(-${current * basis}%)`;
  }
  function next() { goTo(current >= maxIndex() ? 0 : current + 1); }
  function prev() { goTo(current <= 0 ? maxIndex() : current - 1); }
  function stop() { if (timer) window.clearInterval(timer); timer = null; }
  function play() { stop(); if (!prefersReducedMotion) timer = window.setInterval(next, 5200); }

  exhibitionRoot.querySelector('[data-exhibition-next]')?.addEventListener('click', () => { next(); play(); });
  exhibitionRoot.querySelector('[data-exhibition-prev]')?.addEventListener('click', () => { prev(); play(); });
  exhibitionRoot.addEventListener('mouseenter', stop);
  exhibitionRoot.addEventListener('mouseleave', play);
  exhibitionRoot.addEventListener('focusin', stop);
  exhibitionRoot.addEventListener('focusout', play);
  exhibitionRoot.addEventListener('touchstart', (event) => {
    startX = event.changedTouches[0].clientX;
    startY = event.changedTouches[0].clientY;
  }, { passive: true });
  exhibitionRoot.addEventListener('touchend', (event) => {
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
  }, { passive: true });
  window.addEventListener('resize', () => goTo(current));
  goTo(0);
  play();
}

document.querySelector('.enquiry')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('.enquiry__submit');
  button.textContent = 'Submitted';
  window.setTimeout(() => { button.textContent = 'Submit'; }, 2200);
});
