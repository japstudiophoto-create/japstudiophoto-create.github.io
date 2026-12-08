(() => {
  'use strict';

  const START = 11;
  const END = 34;
  const COVER = 33;
  const VERSION = 'dt-20261208-2';
  const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'JPG', 'JPEG', 'PNG', 'WEBP', 'AVIF'];
  const FOLDERS = ['', 'assets/', 'assets/dualidad/'];
  const encodePath = (value) => value.split('/').map((part) => encodeURIComponent(part)).join('/');
  const baseName = (n) => `PROYECTO DUALIDAD TORACICA-${n} copia 2`;
  const candidatesFor = (n) => FOLDERS.flatMap((folder) => EXTENSIONS.map((ext) => `./${folder}${encodePath(baseName(n) + '.' + ext)}?v=${VERSION}`));

  const curtain = document.querySelector('.dt-curtain');
  const cover = document.getElementById('dtCover');
  const gallery = document.getElementById('dtGallery');
  const status = document.getElementById('dtLoadStatus');
  const lightbox = document.getElementById('dtLightbox');
  const lightboxImage = document.getElementById('dtLightboxImage');
  const caption = document.getElementById('dtLightboxCaption');
  const closeButton = document.getElementById('dtClose');
  const prevButton = document.getElementById('dtPrev');
  const nextButton = document.getElementById('dtNext');
  const records = new Map();
  let activeNumber = COVER;
  let returnFocus = null;
  let touchStartX = null;
  let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Resolve the original filename without changing its spelling. Files may be at
  // repository root or in assets; several common image extensions are tested.
  function resolveImage(number, onSuccess, onFailure) {
    const candidates = candidatesFor(number);
    let index = 0;
    const probe = new Image();
    const next = () => {
      if (index >= candidates.length) {
        onFailure?.();
        return;
      }
      const src = candidates[index++];
      probe.onload = () => onSuccess(src, probe.naturalWidth, probe.naturalHeight);
      probe.onerror = next;
      probe.src = src;
    };
    next();
  }

  // Cover: same original photograph number 33; no filters or cropping changes to file.
  resolveImage(COVER, (src) => {
    cover.src = src;
    cover.addEventListener('load', () => cover.classList.add('is-ready'), { once: true });
    if (cover.complete && cover.naturalWidth) cover.classList.add('is-ready');
  }, () => {
    cover.alt = `No se encontró ${baseName(COVER)}. Comprueba el nombre y la extensión en GitHub.`;
    cover.classList.add('is-ready');
    cover.style.opacity = '0';
    console.error('JAP Studio: no se pudo localizar la imagen de portada de Dualidad Torácica.');
  });

  // Build 24 images in the exact requested numeric order (11–34).
  const fragment = document.createDocumentFragment();
  for (let number = START; number <= END; number += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dt-photo is-loading';
    button.dataset.number = String(number);
    button.setAttribute('aria-label', `Ampliar fotografía ${number} de Dualidad Torácica`);
    const image = document.createElement('img');
    image.alt = `Dualidad Torácica — fotografía ${number}`;
    image.decoding = 'async';
    image.loading = number <= 12 ? 'eager' : 'lazy';
    image.fetchPriority = number === START ? 'high' : 'auto';
    image.dataset.number = String(number);
    const label = document.createElement('span');
    label.className = 'dt-photo-number';
    label.textContent = String(number).padStart(2, '0');
    button.append(image, label);
    fragment.append(button);
    records.set(number, { button, image, src: null, status: 'pending' });
  }
  gallery.append(fragment);

  function setLoaded(record, src, width, height) {
    record.src = src;
    record.status = 'loaded';
    record.image.src = src;
    record.image.width = width;
    record.image.height = height;
    record.image.addEventListener('load', () => record.button.classList.remove('is-loading'), { once: true });
    record.button.classList.remove('is-loading', 'is-missing');
  }
  function markMissing(record, number) {
    record.status = 'missing';
    record.button.classList.remove('is-loading');
    record.button.classList.add('is-missing');
    record.button.dataset.filename = `${baseName(number)}.[jpg / jpeg / png / webp] — no localizado`;
    record.button.disabled = true;
    console.error(`JAP Studio: no se encontró el archivo ${baseName(number)} con extensiones habituales en la raíz ni en assets.`);
  }
  function loadRecord(number) {
    const record = records.get(number);
    if (!record || record.status !== 'pending') return;
    record.status = 'loading';
    resolveImage(number, (src, width, height) => setLoaded(record, src, width, height), () => markMissing(record, number));
  }

  // Initial photograph first; subsequent files are fetched near the viewport.
  loadRecord(START);
  const galleryButtons = [...gallery.querySelectorAll('.dt-photo')];
  if ('IntersectionObserver' in window) {
    const loaderObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const number = Number(entry.target.dataset.number);
          loadRecord(number);
          loaderObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '900px 0px 900px 0px', threshold: 0.01 });
    galleryButtons.forEach((button) => loaderObserver.observe(button));

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    galleryButtons.forEach((button) => revealObserver.observe(button));
  } else {
    galleryButtons.forEach((button) => {
      button.classList.add('is-visible');
      loadRecord(Number(button.dataset.number));
    });
  }

  const statusTimer = window.setInterval(() => {
    const done = [...records.values()].filter((item) => item.status === 'loaded' || item.status === 'missing').length;
    if (status) status.textContent = done === 0 ? 'Preparando secuencia fotográfica…' : `${done} / ${END - START + 1} FOTOGRAFÍAS LOCALIZADAS`;
    if (done === END - START + 1) {
      window.clearInterval(statusTimer);
      const missing = [...records.values()].filter((item) => item.status === 'missing').length;
      if (status && missing > 0) status.textContent = `${END - START + 1 - missing} / ${END - START + 1} FOTOGRAFÍAS DISPONIBLES · ${missing} NO LOCALIZADAS`;
      else if (status) status.textContent = 'SECUENCIA COMPLETA · 11 — 34';
    }
  }, 450);

  // Cinematic open transition into this project from another local page.
  document.body.classList.add('dt-entering');
  window.addEventListener('load', () => {
    window.setTimeout(() => document.body.classList.remove('dt-entering'), reducedMotion ? 0 : 650);
  }, { once: true });

  function loadedNumbers() {
    return [...records.entries()].filter(([, record]) => record.status === 'loaded').map(([number]) => number).sort((a, b) => a - b);
  }
  function showPhoto(number) {
    const record = records.get(number);
    if (!record || record.status !== 'loaded' || !lightboxImage) return;
    activeNumber = number;
    lightboxImage.classList.remove('is-ready');
    caption.textContent = `${String(number).padStart(2, '0')} / ${END}`;
    const finish = () => lightboxImage.classList.add('is-ready');
    lightboxImage.onload = finish;
    lightboxImage.src = record.src;
    lightboxImage.alt = `Dualidad Torácica — fotografía ${number}`;
    if (lightboxImage.complete && lightboxImage.naturalWidth > 0) finish();
    // Warm next and previous images while the user is viewing the current one.
    [number + 1, number - 1].filter((n) => n >= START && n <= END).forEach(loadRecord);
  }
  function openViewer(number, opener) {
    const record = records.get(number);
    if (!record || record.status !== 'loaded') return;
    returnFocus = opener || document.activeElement;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('dt-lightbox-open');
    showPhoto(number);
    closeButton.focus({ preventScroll: true });
  }
  function closeViewer() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('dt-lightbox-open');
    lightboxImage.classList.remove('is-ready');
    if (returnFocus && typeof returnFocus.focus === 'function') returnFocus.focus({ preventScroll: true });
  }
  function moveViewer(delta) {
    const numbers = loadedNumbers();
    if (!numbers.length) return;
    let index = numbers.indexOf(activeNumber);
    if (index < 0) index = 0;
    const next = numbers[(index + delta + numbers.length) % numbers.length];
    showPhoto(next);
  }
  gallery.addEventListener('click', (event) => {
    const button = event.target.closest('.dt-photo');
    if (button && !button.disabled) openViewer(Number(button.dataset.number), button);
  });
  closeButton.addEventListener('click', closeViewer);
  prevButton.addEventListener('click', () => moveViewer(-1));
  nextButton.addEventListener('click', () => moveViewer(1));
  lightbox.addEventListener('click', (event) => { if (event.target === lightbox) closeViewer(); });
  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') { event.preventDefault(); closeViewer(); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); moveViewer(-1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); moveViewer(1); }
  });
  lightbox.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0]?.clientX ?? null; }, { passive: true });
  lightbox.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    if (Math.abs(delta) > 45) moveViewer(delta < 0 ? 1 : -1);
    touchStartX = null;
  }, { passive: true });

  // Exit veil on the explicit return-to-portfolio action only.
  document.querySelectorAll('.dt-back,.dt-home-link').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
      event.preventDefault();
      document.body.classList.add('dt-leaving');
      window.setTimeout(() => { window.location.href = link.href; }, reducedMotion ? 0 : 620);
    });
  });
})();
