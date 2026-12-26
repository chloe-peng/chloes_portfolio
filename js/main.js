/* ==========================================================================
   main.js: shared behaviour for every page
   Load at the end of <head> with defer:  <script src="js/main.js" defer></script>
   Also put this one line in <head>, BEFORE the CSS links, so the mobile menu
   starts closed without a flash:
     <script>document.documentElement.classList.add("js");</script>
   ========================================================================== */

/* ---------- Photo carousels ----------
   Prev/next buttons scroll one photo at a time and grey out at either end.
   Swiping and arrow keys are handled by the browser (CSS scroll-snap).

   Linked text (About "Why design?"): give the carousel
     data-carousel-panels="ID"
   where ID is the id of an element holding one [data-panel] per slide, in the
   same order. Whichever photo is showing, its panel gets .is-active and the
   others are hidden. This follows the photo, so it works for the buttons,
   swiping and the keyboard alike. */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelectorAll(".carousel").forEach(function (carousel) {
    const track = carousel.querySelector(".carousel__track");
    const prev = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");
    if (!track || !prev || !next) return;

    const slides = Array.from(track.querySelectorAll(".carousel__slide"));
    const panelsId = carousel.getAttribute("data-carousel-panels");
    const panelBox = panelsId ? document.getElementById(panelsId) : null;
    const panels = panelBox ? Array.from(panelBox.querySelectorAll("[data-panel]")) : [];
    let current = -1;

    function step() {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return slides.length ? slides[0].getBoundingClientRect().width + gap : track.clientWidth;
    }

    // The slide whose left edge is closest to the track's left edge is the one showing
    function activeIndex() {
      const left = track.getBoundingClientRect().left;
      let best = 0;
      let bestDistance = Infinity;
      slides.forEach(function (slide, i) {
        const distance = Math.abs(slide.getBoundingClientRect().left - left);
        if (distance < bestDistance) { bestDistance = distance; best = i; }
      });
      // At the far right end the last slide may never reach the left edge
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 1) best = slides.length - 1;
      return best;
    }

    function showPanel(index) {
      panels.forEach(function (panel, i) {
        const active = i === index;
        panel.classList.toggle("is-active", active);
        panel.setAttribute("aria-hidden", String(!active));
      });
    }

    function update() {
      const max = track.scrollWidth - track.clientWidth - 1;
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= max;

      const index = activeIndex();
      if (index !== current) {
        current = index;
        if (panels.length) showPanel(index);
        // Other scripts can listen for this: carousel.addEventListener("carousel:change", …)
        carousel.dispatchEvent(new CustomEvent("carousel:change", { detail: { index: index } }));
      }
    }

    function go(direction) {
      track.scrollBy({
        left: direction * step(),
        behavior: reduceMotion.matches ? "auto" : "smooth",
      });
    }

    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });

    let ticking = false;
    track.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  });
})();

(function () {
  "use strict";

  /* ---------- Mobile menu ---------- */

  const toggle = document.querySelector(".nav-toggle");
  if (!toggle) return;

  const nav = document.getElementById(toggle.getAttribute("aria-controls"));
  if (!nav) return;

  const desktop = window.matchMedia("(min-width: 1024px)");

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".visually-hidden").textContent = open ? "Close menu" : "Menu";
    nav.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", function () {
    setOpen(!isOpen());
  });

  // Escape closes the menu and puts focus back on the button
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Picking a link (including #anchors on the same page) closes the menu
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setOpen(false);
  });

  // Clicking anywhere outside the header closes the menu
  document.addEventListener("click", function (event) {
    if (isOpen() && !event.target.closest(".site-header")) setOpen(false);
  });

  // Resizing up to desktop resets the menu state
  desktop.addEventListener("change", function (event) {
    if (event.matches) setOpen(false);
  });
})();
