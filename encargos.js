(() => {
  'use strict';

  // Enhancements only: core navigation, service links and FAQ use native HTML.
  const form = document.getElementById('enquiryForm');
  const serviceSelect = document.getElementById('tipoEncargo');
  const formNote = document.getElementById('formNote');

  // Clicking anywhere on a service row still follows its native #contacto link.
  // This handler only preselects the matching service in the form.
  if (serviceSelect) {
    document.querySelectorAll('.service-row[data-service]').forEach((row) => {
      row.addEventListener('click', () => {
        const requested = row.dataset.formValue || row.dataset.service;
        const option = Array.from(serviceSelect.options).find((item) =>
          item.text.trim().toLocaleLowerCase('es') === requested.trim().toLocaleLowerCase('es')
        );
        if (option) {
          serviceSelect.value = option.value || option.text;
          serviceSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    });
  }

  // Progressive visual entrance without hiding content if JS/observer is unavailable.
  try {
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
      document.querySelectorAll('.reveal').forEach((item) => observer.observe(item));
    }
  } catch (error) {
    // The page remains fully visible and usable without reveal animations.
  }

  // Submit: open a prefilled email. The form's native mailto action remains as fallback.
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
