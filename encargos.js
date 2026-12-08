(() => {
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.querySelector('span').textContent = isOpen ? '−' : '+';
    });
    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.querySelector('span').textContent = '+';
      });
    });
  }

  const revealItems = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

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
        '',
        'Detalles:',
        data.get('mensaje') || 'Sin detalles adicionales.'
      ].join('\n');
      const mailto = `mailto:japstudio.photo@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (formNote) formNote.textContent = 'Se abrirá tu aplicación de correo con la consulta preparada. Revisa el contenido y envíalo desde allí.';
      window.location.href = mailto;
    });
  }
})();
