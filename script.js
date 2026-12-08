(() => {
  const body = document.body;
  const cover = document.querySelector('.cover');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Deterministic pseudo-random barcodes
  document.querySelectorAll('.barcode').forEach((el) => {
    let s = Number(el.dataset.seed) || 1;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 46; i++) {
      const bar = document.createElement('i');
      bar.style.width = `${1 + Math.floor(rnd() * 3)}px`;
      bar.style.marginRight = `${1 + Math.floor(rnd() * 3)}px`;
      frag.appendChild(bar);
    }
    el.appendChild(frag);
  });

  let timer;
  const open = (instant = false) => {
    if (body.classList.contains('is-open')) return;
    clearTimeout(timer);
    body.classList.add('is-opening');
    const finish = () => {
      body.classList.remove('is-closed');
      body.classList.add('is-open');
    };
    if (instant || reduced) finish();
    else timer = setTimeout(finish, 1100);
  };

  const close = () => {
    clearTimeout(timer);
    window.scrollTo({ top: 0, behavior: 'instant' });
    body.classList.remove('is-open', 'is-opening');
    body.classList.add('is-closed');
    history.replaceState(null, '', location.pathname);
  };

  cover.addEventListener('click', () => open());
  cover.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });

  document.querySelectorAll('[data-close]').forEach((a) =>
    a.addEventListener('click', (e) => { e.preventDefault(); close(); })
  );

  // Nav links open the magazine first, then jump to the section
  document.querySelectorAll('.masthead__nav a, #contents .tracklist a').forEach((a) =>
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const wasOpen = body.classList.contains('is-open');
      open(true);
      requestAnimationFrame(() => target.scrollIntoView({ behavior: wasOpen ? 'smooth' : 'instant' }));
    })
  );

  // Every fresh load starts on the closed cover. The only exception is a
  // one-shot hand-off from a project page ("All projects"), stored in sessionStorage.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  const ret = sessionStorage.getItem('jn-return');
  sessionStorage.removeItem('jn-return');
  const target = ret && document.getElementById(ret);
  if (target) {
    open(true);
    requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
  }
})();
