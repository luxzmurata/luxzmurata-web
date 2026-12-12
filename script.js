/**
 * luxz_murata.dev - site interactions
 * -----------------------------------
 * Edita CONFIG para personalizar el contacto.
 */

const CONFIG = {
  // Cambia esto por tu correo real para recibir los mensajes del formulario.
  contactEmail: "tu@email.com",
  siteName: "luxz_murata.dev"
};

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const navAnchors = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const contactForm = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  const yearEl = document.getElementById("footer-year");

  /* Footer year */
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Mobile menu */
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
    if (!menuToggle || !navLinks) return;
    if (!menuToggle.classList.contains("active")) return;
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

  /* Inquiry links (project -> contact form) */
  const inquiryLinks = Array.from(document.querySelectorAll("[data-inquiry]"));
  const typeSelect = document.getElementById("type");
  const messageField = document.getElementById("message");

  inquiryLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const subject = link.getAttribute("data-inquiry") || "";
      if (!subject) return;

      if (typeSelect) {
        const hasOption = Array.from(typeSelect.options).some((o) => o.value === subject);
        typeSelect.value = hasOption ? subject : "Proyecto a medida";
      }

      if (messageField && !messageField.value.trim()) {
        messageField.value = `Hola, me interesa "${subject}". Quisiera más información.`;
      } else if (messageField) {
        const current = messageField.value.trim();
        if (!current.toLowerCase().includes(subject.toLowerCase())) {
          messageField.value = `Hola, me interesa "${subject}".\n\n` + current;
        }
      }

      if (feedback) {
        feedback.textContent = "";
        feedback.className = "form-feedback";
      }
    });
  });

  /* Contact form (mailto composer) */
  const showFeedback = (message, type) => {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = "form-feedback" + (type === "success" ? " is-success" : "");
  };

  const clearError = (field) => field.classList.remove("has-error");
  const markError = (field) => field.classList.add("has-error");

  if (contactForm) {
    const nameField = document.getElementById("name");
    const emailField = document.getElementById("email");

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
      if (!name) { if (nameField) markError(nameField); hasError = true; }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (emailField) markError(emailField); hasError = true; }
      if (!message) { if (messageField) markError(messageField); hasError = true; }

      if (hasError) {
        showFeedback("Completa los campos marcados correctamente.", "error");
        return;
      }

      const destination = CONFIG.contactEmail && CONFIG.contactEmail !== "tu@email.com"
        ? CONFIG.contactEmail
        : "tu@email.com";

      const subject = `[${CONFIG.siteName}] ${type} — ${name}`;
      const body = [
        `Hola, soy ${name}.`,
        "",
        `Asunto: ${type}`,
        `Correo de contacto: ${email}`,
        "",
        "Mensaje:",
        message,
        "",
        "---",
        "Enviado desde " + CONFIG.siteName
      ].join("\n");

      const mailto = `mailto:${encodeURIComponent(destination)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (destination === "tu@email.com") {
        showFeedback("Configura CONFIG.contactEmail en script.js para recibir mensajes. Abriendo borrador...", "error");
      } else {
        showFeedback("Abriendo tu correo con el mensaje listo...", "success");
      }

      window.setTimeout(() => {
        window.location.href = mailto;
      }, destination === "tu@email.com" ? 600 : 100);
    });
  }
});
