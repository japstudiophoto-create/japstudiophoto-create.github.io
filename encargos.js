(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js-enhanced');

  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      const mark = menuToggle.querySelector('span');
      if (mark) mark.textContent = isOpen ? '−' : '+';
    });
    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        const mark = menuToggle.querySelector('span');
        if (mark) mark.textContent = '+';
      });
    });
  }

  // Las filas de servicios completas son enlaces. Al pulsarlas, el formulario
  // baja a contacto y deja seleccionado el servicio correspondiente.
  const serviceSelect = document.querySelector('#enquiryForm select[name="tipo"]');
  document.querySelectorAll('.service-row[data-service]').forEach((row) => {
    row.addEventListener('click', () => {
      if (!serviceSelect) return;
      const requested = row.dataset.formValue || row.dataset.service;
      const option = Array.from(serviceSelect.options).find((item) => item.text.trim() === requested);
      if (option) serviceSelect.value = option.value || option.text;
    });
  });

  // Animación progresiva; si IntersectionObserver no está disponible,
  // mostramos todo el contenido para que nada quede invisible.
  const revealItems = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Acordeón: mantiene un único bloque abierto para facilitar la lectura.
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => { if (other !== item) other.open = false; });
    });
  });

  const form = document.getElementById('enquiryForm');
  const formNote = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const subject = `Consulta de encargo — ${data.get('tipo')}`;
      const body = [
        `Nombre: ${data.get('nombre')}`,
        `Correo: ${data.get('email')}`,
        `Tipo de encargo: ${data.get('tipo')}`,
        `Fecha aproximada: ${data.get('fecha') || 'No indicada'}`,
        `Localización: ${data.get('localizacion') || 'No indicada'}`,
        '', 'Detalles:', data.get('mensaje') || 'Sin detalles adicionales.'
      ].join('\n');
      const mailto = `mailto:japstudio.photo@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (formNote) formNote.textContent = 'Se abrirá tu aplicación de correo con la consulta preparada. Revisa el contenido y envíalo desde allí.';
      window.location.href = mailto;
    });
  }
})();
