// Case study page: sidebar progress, collapse toggle, flow tabs.
(function () {
  const links = Array.from(document.querySelectorAll('.toc a'));
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const fill = document.querySelector('.progress__fill');
  const count = document.querySelector('.progress__count');
  const next = document.querySelector('.progress__next');

  function setActive(i) {
    links.forEach((a, j) => a.classList.toggle('is-active', j === i));
    if (fill) fill.style.width = ((i + 1) / sections.length * 100) + '%';
    if (count) count.textContent = (i + 1) + ' / ' + sections.length;
    if (next) next.textContent = links[i + 1] ? links[i + 1].textContent : 'Thanks for reading';
  }

  function onScroll() {
    const mark = window.innerHeight * 0.35;
    let current = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= mark) current = i; });
    setActive(current);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // collapse sidebar
  const sidebar = document.getElementById('sidebar');
  const toggle = sidebar && sidebar.querySelector('.sidebar__toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const collapsed = sidebar.classList.toggle('is-collapsed');
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.setAttribute('aria-label', collapsed ? 'Expand sections' : 'Collapse sections');
    });
  }

  // tabs
  document.querySelectorAll('[data-tabs]').forEach(root => {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    function select(tab) {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        select(n); n.focus();
      });
    });
  });

  // Keep only one video playing at a time.
  const videos = Array.from(document.querySelectorAll('video'));
  videos.forEach(video => {
    video.addEventListener('play', () => {
      videos.forEach(other => {
        if (other !== video) other.pause();
      });
    });
  });

  const viewAutoplayVideo = document.querySelector('[data-autoplay-on-view]');
  if (viewAutoplayVideo) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      viewAutoplayVideo.controls = true;
    } else {
      const videoObserver = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          viewAutoplayVideo.play().catch(() => { viewAutoplayVideo.controls = true; });
        } else {
          viewAutoplayVideo.pause();
        }
      }, { threshold: 0.5 });
      videoObserver.observe(viewAutoplayVideo);
    }
  }
})();
