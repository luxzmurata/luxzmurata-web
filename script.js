/**
 * luxz_murata.dev - site interactions
 */

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const navAnchors = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const yearEl = document.getElementById("footer-year");

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const setMenu = (open) => {
    if (!menuToggle || !navLinks) return;
    menuToggle.classList.toggle("active", open);
    navLinks.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.classList.toggle("nav-open", open);
  };

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      setMenu(!menuToggle.classList.contains("active"));
    });
  }

  navAnchors.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  document.addEventListener("click", (event) => {
    if (!menuToggle || !navLinks || !menuToggle.classList.contains("active")) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    const header = document.querySelector(".site-header");
    if (header && !header.contains(target)) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (window.innerWidth > 720) {
        setMenu(false);
        document.body.classList.remove("nav-open");
      }
    }, 100);
  });
});
