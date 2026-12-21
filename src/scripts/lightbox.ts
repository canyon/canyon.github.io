// Opens the photographs of every [data-lightbox] list in PhotoSwipe, each with its caption under it, and lets a
// mouse drag any [data-drag] row sideways (touch and trackpads scroll it natively).
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';

for (const gallery of document.querySelectorAll<HTMLElement>('[data-lightbox]')) {
  const lightbox = new PhotoSwipeLightbox({
    gallery,
    // Photographs hidden by a filter are skipped.
    children: 'li:not([hidden]) a',
    pswpModule: () => import('photoswipe'),
    bgOpacity: 0.96,
    padding: { top: 24, bottom: 96, left: 16, right: 16 },
  });
  lightbox.on('uiRegister', () => {
    lightbox.pswp?.ui?.registerElement({
      name: 'caption',
      order: 9,
      isButton: false,
      appendTo: 'root',
      onInit: (el, pswp) => {
        pswp.on('change', () => {
          el.textContent = pswp.currSlide?.data.element?.dataset.caption ?? '';
        });
      },
    });
  });
  lightbox.init();
}

const DRAG_PX = 6;
for (const track of document.querySelectorAll<HTMLElement>('[data-drag]')) {
  let pointer: number | null = null;
  let startX = 0;
  let startLeft = 0;
  let dragged = false;
  track.addEventListener('dragstart', (e) => e.preventDefault());
  track.addEventListener('pointerdown', (e) => {
    // A held row (the pinned gallery) does not scroll sideways, so there is nothing to drag.
    if (e.pointerType !== 'mouse' || e.button !== 0 || getComputedStyle(track).overflowX === 'visible') return;
    pointer = e.pointerId;
    startX = e.clientX;
    startLeft = track.scrollLeft;
    dragged = false;
  });
  track.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointer) return;
    const dx = e.clientX - startX;
    if (!dragged && Math.abs(dx) > DRAG_PX) {
      dragged = true;
      track.setPointerCapture(e.pointerId);
      track.classList.add('is-dragging');
    }
    if (dragged) track.scrollLeft = startLeft - dx;
  });
  const end = () => {
    pointer = null;
    track.classList.remove('is-dragging');
  };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);
  // A drag that ends on a photograph does not open it.
  track.addEventListener(
    'click',
    (e) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
}
