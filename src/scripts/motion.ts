// Scroll entrances and counters. Parts already on screen at load stay put; the rest rise once as they come in.
// [data-reveal] rises 8px and fades in (global.css), [data-count="1234.5"] counts up to its value from 0.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t: number) => 1 - (1 - t) ** 4; // close to cubic-bezier(0.22, 1, 0.36, 1)

function count(el: HTMLElement) {
  const to = Number(el.dataset.count);
  const places = (el.dataset.count!.split('.')[1] ?? '').length;
  const format = new Intl.NumberFormat('en-US', { minimumFractionDigits: places, maximumFractionDigits: places });
  const start = performance.now();
  const duration = 1100;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    el.textContent = format.format(to * ease(t));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

if (!still) {
  document.documentElement.classList.add('motion');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.classList.add('is-in');
        if (el.dataset.count) count(el);
        io.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  for (const el of document.querySelectorAll<HTMLElement>('[data-reveal], [data-count]')) {
    if (el.hasAttribute('data-reveal') && el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in');
    else io.observe(el);
  }
}
