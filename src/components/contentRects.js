// Where text and other content sits on screen, so background effects can keep clear of it.
// Shared by the code snippets, the spark and the circuit traces. Positions are measured on the
// page about three times a second and simply shifted while scrolling, which keeps scrolling smooth.
const CONTENT = [
  'h1', 'h2', 'h3', 'h4', 'p', 'a', 'button', 'label', 'input', 'textarea', 'figure', 'img',
  'li', 'dt', 'dd', 'span', 'svg', '.chip', '.glass',
].join(', ');

let pageRects = [];
let measuredAt = -Infinity;
let measuredX = 0;
let measuredY = 0;
let view = [];
let viewY = NaN;
let viewX = NaN;

function measure() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  measuredX = window.scrollX;
  measuredY = window.scrollY;
  pageRects = [];
  document.querySelectorAll(CONTENT).forEach((el) => {
    if (el.closest('[aria-hidden="true"].fixed')) return; // the background itself
    if (el.parentElement?.closest(CONTENT)) return; // already covered by a larger element
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < -vh || r.top > vh * 2) return;
    if (r.width > vw * 0.95 && r.height > vh * 0.8) return; // page-sized wrappers
    pageRects.push({ left: r.left + measuredX, right: r.right + measuredX, top: r.top + measuredY, bottom: r.bottom + measuredY });
  });
  viewY = NaN;
}

export function contentRects(fresh = false) {
  const now = performance.now();
  if (fresh || now - measuredAt > 300 || Math.abs(window.scrollY - measuredY) > window.innerHeight * 0.6) {
    measuredAt = now;
    measure();
  }
  if (window.scrollY !== viewY || window.scrollX !== viewX) {
    viewY = window.scrollY;
    viewX = window.scrollX;
    view = pageRects.map((r) => ({ left: r.left - viewX, right: r.right - viewX, top: r.top - viewY, bottom: r.bottom - viewY }));
  }
  return view;
}

// Erase whatever a canvas drew around content, with a soft edge
export function clearContent(ctx, rects) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  const box = (r, pad) => {
    const w = r.right - r.left + pad * 2;
    const h = r.bottom - r.top + pad * 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(r.left - pad, r.top - pad, w, h, pad);
    else ctx.rect(r.left - pad, r.top - pad, w, h);
    ctx.fill();
  };
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rects.forEach((r) => box(r, 26));
  ctx.fillStyle = 'rgba(0,0,0,1)';
  rects.forEach((r) => box(r, 12));
  ctx.restore();
}
