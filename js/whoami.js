// whoami: the ID badge, on its own page (whoami.html).
// The badge drops in on load. [ x ], Esc or a click outside the badge
// lifts it away and goes back to the home page.

(function () {
  const overlay = document.getElementById('whoami');
  if (!overlay) return;

  const badge = overlay.querySelector('.badge');
  const home = 'index.html';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let leaving = false;

  overlay.classList.add('is-open');
  badge.focus({ preventScroll: true });

  function leave() {
    if (leaving) return;
    leaving = true;
    if (reduceMotion) { location.href = home; return; }
    overlay.classList.remove('is-open');
    overlay.classList.add('is-closing');
    setTimeout(() => { location.href = home; }, 400);
  }

  overlay.addEventListener('click', (e) => {
    // let ctrl/cmd-click etc. open home in a new tab as normal
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (e.target.closest('[data-close]')) {
      e.preventDefault();
      leave();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') leave();
  });

  // coming back with the back button: show the badge again
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    leaving = false;
    overlay.classList.remove('is-closing');
    overlay.classList.add('is-open');
  });

  // the badge tilts a little towards the mouse
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    overlay.addEventListener('pointermove', (e) => {
      if (leaving) return;
      const r = badge.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / r.width;
      const y = (e.clientY - (r.top + r.height / 2)) / r.height;
      badge.style.transform = `rotateY(${(x * 6).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg)`;
    });
    overlay.addEventListener('pointerleave', () => { badge.style.transform = ''; });
  }
})();
