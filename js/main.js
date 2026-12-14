/* ==========================================================================
   main.js: shared behaviour for every page
   Load at the end of <head> with defer:  <script src="js/main.js" defer></script>
   Also put this one line in <head>, BEFORE the CSS links, so the mobile menu
   starts closed without a flash:
     <script>document.documentElement.classList.add("js");</script>
   ========================================================================== */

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
