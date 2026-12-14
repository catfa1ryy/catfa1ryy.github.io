// projects: a Finder-style window, on its own page (projects.html).
// Click a pill (or use ‹ › / the arrow keys) to preview a project.
// projects.html#enclave opens with that project selected.
// The red dot, Esc or a click outside closes it and goes back home.

(function () {
  const overlay = document.getElementById('projects');
  if (!overlay) return;

  const finder = overlay.querySelector('.finder');
  const main = overlay.querySelector('.finder__main');
  const files = [...overlay.querySelectorAll('.file[data-project]')];
  const status = overlay.querySelector('.finder__status');
  const phone = window.matchMedia('(max-width: 760px)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const home = 'index.html';
  let current = null;
  let leaving = false;

  // on phones the open project sits right under its row; on bigger screens it sits on the right
  function placePreviews() {
    files.forEach((file) => {
      const preview = document.getElementById(file.getAttribute('aria-controls'));
      if (phone.matches) file.after(preview);
      else main.appendChild(preview);
    });
  }

  function select(id, animate = true) {
    const file = files.find((f) => f.dataset.project === id) || files[0];
    current = file.dataset.project;
    files.forEach((f) => {
      const on = f === file;
      f.classList.toggle('is-selected', on);
      f.setAttribute('aria-pressed', on ? 'true' : 'false');
      const preview = document.getElementById(f.getAttribute('aria-controls'));
      preview.hidden = !on;
      if (on && animate && !reduceMotion) {
        preview.classList.remove('is-entering');
        void preview.offsetWidth;
        preview.classList.add('is-entering');
      }
    });
    history.replaceState(null, '', '#' + current);
    if (status) status.textContent = `${files.length} items · 1 selected · 0 bytes sent`;
  }

  function step(dir) {
    const i = files.findIndex((f) => f.dataset.project === current);
    const next = files[(i + dir + files.length) % files.length];
    select(next.dataset.project);
    next.focus({ preventScroll: true });
  }

  function leave() {
    if (leaving) return;
    leaving = true;
    if (reduceMotion) { location.href = home; return; }
    overlay.classList.remove('is-open');
    overlay.classList.add('is-closing');
    setTimeout(() => { location.href = home; }, 300);
  }

  placePreviews();
  phone.addEventListener('change', placePreviews);
  select(location.hash.slice(1), false);
  overlay.classList.add('is-open');
  finder.focus({ preventScroll: true });

  files.forEach((f) => f.addEventListener('click', () => {
    // on phones, tapping the open project closes it again
    if (phone.matches && f.dataset.project === current && !f.nextElementSibling.hidden) {
      f.nextElementSibling.hidden = true;
      f.classList.remove('is-selected');
      f.setAttribute('aria-pressed', 'false');
      return;
    }
    select(f.dataset.project);
  }));

  overlay.querySelectorAll('[data-step]').forEach((b) =>
    b.addEventListener('click', () => step(Number(b.dataset.step))));

  overlay.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (e.target.closest('[data-close]')) { e.preventDefault(); leave(); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') leave();
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  // coming back with the back button: show the window again
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    leaving = false;
    overlay.classList.remove('is-closing');
    overlay.classList.add('is-open');
  });
})();
