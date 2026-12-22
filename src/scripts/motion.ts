// Scroll entrances. [data-reveal] rises 8px and fades in (global.css); parts already on screen at load stay put.
// [data-enter] gets .is-in the first time it comes into view, at load too: a value's digits roll (Roll.astro) and the
// footer's name rises (Wordmark.astro).
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('motion');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  for (const el of document.querySelectorAll<HTMLElement>('[data-reveal], [data-enter]')) {
    if (el.hasAttribute('data-reveal') && el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in');
    else io.observe(el);
  }
}
