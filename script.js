/**
 * LuxzMurataDev - Site interactions
 * ---------------------------------
 * Edita la configuración de abajo para personalizar tu página.
 */

const CONFIG = {
  // Cambia esto por tu correo real para recibir los mensajes del formulario.
  contactEmail: "tu@email.com",

  // Opcional: nombre que aparece en el asunto del correo.
  siteName: "LuxzMurataDev"
};

document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const navAnchors = Array.from(document.querySelectorAll('.nav-link, .nav-cta[href^="#"]'));
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const contactForm = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  const yearEl = document.getElementById("footer-year");

  /* ---------- Footer year ---------- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Header scroll state ---------- */
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 10);
  };

  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  /* ---------- Mobile menu ---------- */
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
      const isOpen = menuToggle.classList.contains("active");
      setMenu(!isOpen);
    });
  }

  // Close menu when a nav link is clicked
  navAnchors.forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  // Close menu when clicking outside
  document.addEventListener("click", (event) => {
    if (!menuToggle || !navLinks) return;
    const isOpen = menuToggle.classList.contains("active");
    if (!isOpen) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (header && !header.contains(target)) {
      setMenu(false);
    }
  });

  // Close menu on Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  // Reset menu state when resizing to desktop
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

  /* ---------- Project filtering ---------- */
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter") || "all";

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      projectCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const matches = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  /* ---------- Inquiry links (project cards -> contact form) ---------- */
  const inquiryLinks = Array.from(document.querySelectorAll("[data-inquiry]"));
  const typeSelect = document.getElementById("type");
  const messageField = document.getElementById("message");

  inquiryLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const subject = link.getAttribute("data-inquiry") || "";
      if (!subject) return;

      // Try to pick a sensible type based on the card category
      const card = link.closest(".project-card");
      const category = card ? card.getAttribute("data-category") : null;
      if (typeSelect) {
        if (category === "mod") typeSelect.value = "Mod";
        else if (category === "programa") typeSelect.value = "Programa";
        else if (category === "proyecto") typeSelect.value = "Proyecto ya creado";
        else typeSelect.value = "Proyecto a medida";
      }

      if (messageField && !messageField.value.trim()) {
        messageField.value = `Hola, me interesa "${subject}". Me gustaría recibir más información.`;
      } else if (messageField) {
        // If there's already text, just prepend a reference if it doesn't mention it
        const current = messageField.value.trim();
        if (!current.toLowerCase().includes(subject.toLowerCase())) {
          messageField.value = `Hola, me interesa "${subject}".\n\n` + current;
        }
      }

      // Clear any previous feedback
      if (feedback) {
        feedback.textContent = "";
        feedback.className = "form-feedback";
      }
    });
  });

  /* ---------- Contact form (mailto composer) ---------- */
  const showFeedback = (message, type) => {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = "form-feedback" + (type === "success" ? " is-success" : "");
  };

  const clearError = (field) => {
    field.classList.remove("has-error");
  };

  const markError = (field) => {
    field.classList.add("has-error");
  };

  if (contactForm) {
    const nameField = document.getElementById("name");
    const emailField = document.getElementById("email");

    // Clear error state on input
    [nameField, emailField, messageField].forEach((field) => {
      if (!field) return;
      field.addEventListener("input", () => clearError(field));
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = nameField ? nameField.value.trim() : "";
      const email = emailField ? emailField.value.trim() : "";
      const type = typeSelect ? typeSelect.value : "Proyecto a medida";
      const message = messageField ? messageField.value.trim() : "";

      let hasError = false;

      if (!name) {
        if (nameField) markError(nameField);
        hasError = true;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (emailField) markError(emailField);
        hasError = true;
      }
      if (!message) {
        if (messageField) markError(messageField);
        hasError = true;
      }

      if (hasError) {
        showFeedback("Por favor, completa los campos marcados correctamente.", "error");
        return;
      }

      const destination = CONFIG.contactEmail && CONFIG.contactEmail !== "tu@email.com"
        ? CONFIG.contactEmail
        : "tu@email.com";

      const subject = `[${CONFIG.siteName}] ${type} — ${name}`;
      const body = [
        `Hola, soy ${name}.`,
        "",
        `Tipo de pedido: ${type}`,
        `Correo de contacto: ${email}`,
        "",
        "Mensaje:",
        message,
        "",
        "---",
        "Enviado desde la web de " + CONFIG.siteName
      ].join("\n");

      const mailto = `mailto:${encodeURIComponent(destination)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      // Warn if the destination is still the placeholder
      if (destination === "tu@email.com") {
        showFeedback("El correo de destino aún no está configurado. Edita CONFIG.contactEmail en script.js. Igual abriré el borrador para que lo veas.", "error");
      } else {
        showFeedback("Abriendo tu correo con el mensaje listo...", "success");
      }

      // Small delay so the user sees the feedback when placeholder is active
      window.setTimeout(() => {
        window.location.href = mailto;
      }, destination === "tu@email.com" ? 600 : 100);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealTargets = [
    ...document.querySelectorAll(".service-card"),
    ...document.querySelectorAll(".project-card"),
    ...document.querySelectorAll(".process-step"),
    ...document.querySelectorAll(".channel"),
    ...document.querySelectorAll(".cta-banner"),
    ...document.querySelectorAll(".contact-form-wrap"),
    ...document.querySelectorAll(".contact-intro")
  ];

  // Add base reveal class and stagger within grids
  const applyStagger = (selector, step) => {
    const groups = new Map();
    document.querySelectorAll(selector).forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      const list = groups.get(parent) || [];
      list.push(el);
      groups.set(parent, list);
    });
    groups.forEach((items) => {
      items.forEach((el, i) => {
        const delay = Math.min(i, 4) * step;
        el.style.transitionDelay = `${delay}ms`;
      });
    });
  };

  revealTargets.forEach((el) => el.classList.add("reveal"));
  applyStagger(".service-card", 90);
  applyStagger(".project-card", 90);
  applyStagger(".process-step", 100);
  applyStagger(".channel", 70);

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }
});
