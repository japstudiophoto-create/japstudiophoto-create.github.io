(() => {
  'use strict';

  const body = document.body;
  window.setTimeout(() => body.classList.remove('is-entering'), 720);
  const header = document.getElementById('siteHeader');
  let previousY = window.scrollY;
  let scrollTicking = false;

  const updateHeader = () => {
    const currentY = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', currentY > 24);
      if (currentY > 150 && currentY > previousY + 3) header.classList.add('hidden');
      else if (currentY < previousY - 3 || currentY < 50) header.classList.remove('hidden');
    }
    previousY = currentY;
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateHeader);
      scrollTicking = true;
    }
  }, { passive: true });

  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  const langButton = document.getElementById('langSwitch');
  const langStorageKey = 'japstudio-language';
  const preferredLanguage = (() => {
    try {
      const saved = localStorage.getItem(langStorageKey);
      if (saved === 'es' || saved === 'en') return saved;
    } catch (_) {}
    return (navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es';
  })();
  let language = preferredLanguage;
  const applyLanguage = (next) => {
    language = next;
    document.documentElement.lang = language;
    document.querySelectorAll('[data-es][data-en]').forEach((element) => {
      element.textContent = element.dataset[language];
    });
    if (langButton) langButton.innerHTML = language === 'es' ? 'ES <span>/</span> EN' : 'EN <span>/</span> ES';
    try { localStorage.setItem(langStorageKey, language); } catch (_) {}
  };
  applyLanguage(language);
  if (langButton) langButton.addEventListener('click', () => applyLanguage(language === 'es' ? 'en' : 'es'));

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Retrato profesional. Se buscan las dos ubicaciones habituales sin modificar el PNG.
  const portrait = document.querySelector('[data-about-portrait]');
  if (portrait) {
    const filename = 'granada joseangelpereira foto fotografo jaen.png';
    const encoded = encodeURIComponent(filename);
    const candidates = [`./assets/${encoded}`, `./${encoded}`, `./assets/${encoded.replace(/\.png$/i, '.PNG')}`, `./${encoded.replace(/\.png$/i, '.PNG')}`];
    let candidateIndex = 0;
    const tryPortrait = () => {
      if (candidateIndex >= candidates.length) {
        portrait.closest('.about-image')?.classList.add('about-image--unavailable');
        return;
      }
      portrait.src = `${candidates[candidateIndex++]}?v=portrait-cinema-2`;
    };
    portrait.addEventListener('error', tryPortrait);
    portrait.addEventListener('load', () => portrait.closest('.about-image')?.classList.remove('about-image--unavailable'));
    tryPortrait();
  }

  // Dualidad Torácica: cargar la fotografía 33 en la tarjeta de proyectos.
  // El archivo puede estar en la raíz, en assets/ o en assets/dualidad/.
  const dualidadCover = document.querySelector('[data-dualidad-cover-image]');
  if (dualidadCover) {
    const coverBase = 'PROYECTO DUALIDAD TORACICA-33 copia 2';
    const coverFolders = ['', 'assets/', 'assets/dualidad/'];
    const coverExtensions = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'JPG', 'JPEG', 'PNG', 'WEBP', 'AVIF'];
    const encodePath = (value) => value.split('/').map((part) => encodeURIComponent(part)).join('/');
    const coverCandidates = coverFolders.flatMap((folder) => coverExtensions.map((ext) => `./${folder}${encodePath(`${coverBase}.${ext}`)}?v=dualidad-cover-20261208-2`));
    const coverProbe = new Image();
    let coverCandidateIndex = 0;
    const tryDualidadCover = () => {
      if (coverCandidateIndex >= coverCandidates.length) {
        dualidadCover.classList.add('cover-image-unavailable');
        console.warn('JAP Studio: no se localizó la fotografía 33 de Dualidad Torácica. Se mantiene la cubierta tipográfica.');
        return;
      }
      const candidate = coverCandidates[coverCandidateIndex++];
      coverProbe.onload = () => {
        dualidadCover.src = candidate;
        dualidadCover.classList.add('is-loaded');
        dualidadCover.closest('.cover-dualidad')?.classList.add('has-project-cover');
      };
      coverProbe.onerror = tryDualidadCover;
      coverProbe.src = candidate;
    };
    tryDualidadCover();
  }

  // Editorial scroll reveals on the home page.
  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealItems.length) {
    document.documentElement.classList.add('has-reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-revealed'));
  }

  // Full-screen page transition for the journey between the portfolio and El Hueco.
  if (!body.classList.contains('el-hueco-page')) document.querySelectorAll('a.cinematic-link[href]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;
      event.preventDefault();
      const curtain = document.querySelector('.page-curtain');
      const label = link.dataset.transitionLabel || (destination.pathname.endsWith('el-hueco.html') ? 'EL HUECO' : 'JAP STUDIO');
      if (curtain) {
        const span = curtain.querySelector('span');
        if (span) span.textContent = label;
      }
      body.classList.add('is-leaving');
      window.setTimeout(() => { window.location.href = destination.href; }, 950);
    });
  });
})();
