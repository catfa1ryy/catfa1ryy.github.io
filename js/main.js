// Home page intro:
// 1. the fingerprint swirls in while each ridge draws itself, centre first
// 2. the five boxes pop up one after another (timed in css/style.css)
// Click the fingerprint to play it again.

(function () {
  const root = document.documentElement;
  const svg = document.getElementById('fingerprint');
  const data = window.FINGERPRINT;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!svg || !data) {
    root.classList.remove('js'); // show everything rather than a blank page
    return;
  }

  // ---- build the ridges ----
  const NS = 'http://www.w3.org/2000/svg';
  const ridges = data.ridges.map(([ring, d]) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
    return { el: p, ring, len: p.getTotalLength() };
  });

  // ---- draw them in ----
  const DRAW_SPREAD = 1000; // ms between the centre ring starting and the outer ring starting
  const DRAW_TIME = 650;    // ms each ridge takes to draw

  function drawRidges() {
    ridges.forEach(({ el, ring, len }) => {
      el.getAnimations().forEach(a => a.cancel());
      if (reduceMotion) return;
      el.style.strokeDasharray = len;
      el.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        {
          duration: DRAW_TIME + Math.random() * 200,
          delay: (ring / data.levels) * DRAW_SPREAD + Math.random() * 120,
          easing: 'cubic-bezier(.3,.6,.2,1)',
          fill: 'both'
        }
      );
    });
  }

  function play() {
    root.classList.remove('is-playing');
    void root.offsetWidth; // restart the css animations
    root.classList.add('is-playing');
    drawRidges();
  }

  play();

  // click the fingerprint (not a box) to scan again
  svg.addEventListener('click', play);
})();
