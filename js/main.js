/* ==========================================================================
   main.js: shared behaviour for every page
   Load at the end of <head> with defer:  <script src="js/main.js" defer></script>
   Also put this one line in <head>, BEFORE the CSS links, so the mobile menu
   starts closed without a flash:
     <script>document.documentElement.classList.add("js");</script>
   ========================================================================== */

/* ---------- Photo carousels ----------
   Prev/next buttons scroll one photo at a time and grey out at either end.
   Swiping and arrow keys are handled by the browser (CSS scroll-snap). */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelectorAll(".carousel").forEach(function (carousel) {
    const track = carousel.querySelector(".carousel__track");
    const prev = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");
    if (!track || !prev || !next) return;

    function step() {
      const slide = track.querySelector(".carousel__slide");
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return slide ? slide.getBoundingClientRect().width + gap : track.clientWidth;
    }

    function update() {
      const max = track.scrollWidth - track.clientWidth - 1;
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= max;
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
