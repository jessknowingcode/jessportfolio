// Shared by the photography pages and the photo sections on index (.dx-grid).
// A photo's size comes from its width/height attributes if set (so lazy-loaded
// photos lay out before they arrive), otherwise from the loaded file.
// Photo grid: tag each photo's orientation from its natural size, then lay photos
// out in justified rows: each row shares one height and fills the full width,
// with every photo at its true aspect ratio. Row breaks are chosen so row heights
// stay close to TARGET. The last row is justified too unless that would make it
// over 1.5x TARGET (too few photos); then it keeps TARGET height, left aligned.
(() => {
const GAP = 24, TARGET = 390, MAX_LAST = TARGET * 1.5;
const mobile = matchMedia('(max-width: 760px)');
const size = (img) => {
  const w = +img.getAttribute('width'), h = +img.getAttribute('height');
  return w && h ? [w, h] : [img.naturalWidth, img.naturalHeight];
};
document.querySelectorAll('.dx-grid').forEach((grid) => {
  const imgs = [...grid.querySelectorAll('img')];
  const orient = (img) => {
    const [w, h] = size(img);
    if (!w) return;
    const r = w / h;
    img.dataset.orient = Math.abs(r - 1) < 0.03 ? 'square' : r > 1 ? 'landscape' : 'portrait';
  };
  const reset = () => {
    grid.classList.remove('is-justified');
    grid.style.height = '';
    imgs.forEach((img) => { img.style.left = img.style.top = img.style.width = img.style.height = ''; });
  };
  const layout = () => {
    if (mobile.matches || imgs.some((img) => !size(img)[0])) return reset();
    const W = grid.clientWidth, n = imgs.length;
    const ratio = imgs.map((img) => { const [w, h] = size(img); return w / h; });
    const rowH = (i, j) => {
      let sum = 0; for (let k = i; k < j; k++) sum += ratio[k];
      return (W - GAP * (j - i - 1)) / sum;
    };
    // best[i]: lowest total cost to lay out photos i..n-1
    const best = Array(n + 1).fill(Infinity), next = Array(n + 1);
    best[n] = 0;
    for (let i = n - 1; i >= 0; i--) {
      for (let j = i + 1; j <= n; j++) {
        const h = rowH(i, j);
        const cost = j === n && h > MAX_LAST ? (TARGET / 2) ** 2 : (h - TARGET) ** 2;
        if (cost + best[j] < best[i]) { best[i] = cost + best[j]; next[i] = j; }
      }
    }
    grid.classList.add('is-justified');
    let y = 0;
    for (let i = 0; i < n; i = next[i]) {
      const j = next[i], full = !(j === n && rowH(i, j) > MAX_LAST);
      const h = full ? rowH(i, j) : TARGET;
      let x = 0;
      for (let k = i; k < j; k++) {
        const w = full && k === j - 1 ? W - x : h * ratio[k];
        const x0 = Math.round(x), x1 = Math.round(x + w);
        Object.assign(imgs[k].style, { left: x0 + 'px', top: Math.round(y) + 'px', width: x1 - x0 + 'px', height: Math.round(h) + 'px' });
        x += w + GAP;
      }
      y += Math.round(h) + GAP;
    }
    grid.style.height = y - GAP + 'px';
  };
  imgs.forEach((img) => {
    orient(img);
    const ready = () => { orient(img); layout(); };
    if (!(img.complete && img.naturalWidth)) img.addEventListener('load', ready, { once: true });
  });
  layout();
  new ResizeObserver(layout).observe(grid);
  mobile.addEventListener('change', layout);
});
})();
