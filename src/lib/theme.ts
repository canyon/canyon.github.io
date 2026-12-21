// Light is the default. A choice of dark is kept in localStorage and applied before the first paint (Base.astro).

export type Theme = 'light' | 'dark';

const KEY = 'theme';
const BAR = { light: '#f5f7fa', dark: '#0b0d14' } as const;

export const currentTheme = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

function apply(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[theme]);
  if (theme === 'dark') localStorage.setItem(KEY, 'dark');
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent<Theme>('themechange', { detail: theme }));
}

/** Switches the theme; with `from` (the control that asked) the new theme grows out of it in a circle. */
export function setTheme(theme: Theme, from?: Element | null) {
  if (theme === currentTheme()) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!from || still || !document.startViewTransition) return apply(theme);

  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  // Theme-dependent visuals are all CSS (the dark: variant), so the class change alone is the new snapshot.
  const t = document.startViewTransition(() => apply(theme));
  t.ready
    .then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {});
}

export const toggleTheme = (from?: Element | null) => setTheme(currentTheme() === 'dark' ? 'light' : 'dark', from);
