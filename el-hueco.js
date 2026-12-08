(() => {
  'use strict';

  const VERSION = 'cinema-20261208-3';
  const photoImages = [...document.querySelectorAll('img[data-photo-index]')];
  const photoByNumber = new Map(photoImages.map((img) => [Number(img.dataset.photoIndex), img]));
  function pathsFor(number) {
    // La ruta principal acordada es assets/1.jpg ... assets/15.jpg.
    // Solo se prueban unas pocas variantes por si GitHub recibió otra capitalización o carpeta.
    return [
      `./assets/${number}.jpg`,
      `./assets/${number}.JPG`,
      `./assets/${number}.jpeg`,
      `./Assets/${number}.jpg`,
      `./assets/el-hueco/${number}.jpg`,
      `./${number}.jpg`
    ];
  }

  function flagMissing(img, number) {
    img.removeAttribute('src');
    img.classList.add('eh-image-missing');
    const trigger = img.closest('button');
    const stage = img.closest('.eh-stage');
    const label = `No se encuentra la fotografía ${number}. Comprueba que esté en assets/${number}.jpg.`;
    if (trigger) {
      trigger.classList.add('is-missing');
      trigger.dataset.errorLabel = label;
      trigger.setAttribute('aria-label', label);
    }
    if (stage) stage.classList.add('is-missing');
    if (number === 1 && trigger) {
      trigger.classList.add('is-missing');
    }
    console.error(`JAP Studio: falta la fotografía ${number}.`);
  }

  function loadPhoto(img, number) {
    const paths = pathsFor(number);
    let position = 0;
    const tryNext = () => {
      if (position >= paths.length) {
        flagMissing(img, number);
        return;
      }
      const current = paths[position++];
      img.onload = () => {
        img.dataset.loadedSrc = img.currentSrc || img.src;
        img.classList.remove('eh-image-missing');
        img.classList.add('is-loaded');
        img.closest('button')?.classList.remove('is-missing');
        img.closest('.eh-stage')?.classList.remove('is-missing');
      };
      img.onerror = tryNext;
      img.src = `${current}?v=${VERSION}`;
    };
    tryNext();
  }

  photoImages.forEach((img) => {
    const number = Number(img.dataset.photoIndex);
    if (Number.isInteger(number) && number >= 1 && number <= 15) loadPhoto(img, number);
    else flagMissing(img, img.dataset.photoIndex || '?');
  });

  // Progressive full-screen scene transitions on vertical scroll.
  const stages = [...document.querySelectorAll('.eh-stage')];
  const ending = document.querySelector('.eh-ending');
  if ('IntersectionObserver' in window) {
    document.body.classList.add('eh-js');
    const stageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -7% 0px' });
    stages.forEach((stage) => stageObserver.observe(stage));
  } else {
    stages.forEach((stage) => stage.classList.add('is-visible'));
    ending?.classList.add('is-visible');
  }

  // Reading progress line.
  const progressBar = document.getElementById('ehProgressBar');
  let progressPending = false;
  const updateProgress = () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressBar.style.width = `${ratio * 100}%`;
    progressPending = false;
  };
  window.addEventListener('scroll', () => {
    if (!progressPending) {
      window.requestAnimationFrame(updateProgress);
      progressPending = true;
    }
  }, { passive: true });
  updateProgress();

  // Immersive lightbox: click any of the 15 photos to enlarge, then move with arrows or keyboard.
  const lightbox = document.getElementById('ehLightbox');
  const lightboxImage = document.getElementById('ehLightboxImage');
  const currentLabel = document.getElementById('ehLightboxCurrent');
  const closeButton = document.getElementById('ehLightboxClose');
  const prevButton = document.getElementById('ehLightboxPrev');
  const nextButton = document.getElementById('ehLightboxNext');
  let activeNumber = 1;
  let lastOpener = null;
  let imageChangeTimer = 0;
  let touchStartX = null;

  function availableNumbers() {
    return [...photoByNumber.keys()].filter((number) => photoByNumber.get(number)?.dataset.loadedSrc).sort((a, b) => a - b);
  }

  function setLightboxPhoto(number, animate = true) {
    const sourceImg = photoByNumber.get(number);
    const source = sourceImg?.dataset.loadedSrc;
    if (!source || !lightboxImage) return;
    activeNumber = number;
    if (currentLabel) currentLabel.textContent = String(number).padStart(2, '0');
    lightbox?.classList.toggle('is-changing', animate);
    lightboxImage.classList.remove('is-ready');
    window.clearTimeout(imageChangeTimer);
    imageChangeTimer = window.setTimeout(() => {
      lightboxImage.onload = () => {
        lightboxImage.classList.add('is-ready');
        lightbox?.classList.remove('is-changing');
      };
      lightboxImage.onerror = () => lightbox?.classList.remove('is-changing');
      lightboxImage.src = source;
      if (lightboxImage.complete && lightboxImage.naturalWidth > 0) {
        lightboxImage.classList.add('is-ready');
        lightbox?.classList.remove('is-changing');
      }
      lightboxImage.alt = `Fotografía ${number} de 15 del proyecto El Hueco ampliada`;
    }, animate ? 150 : 0);
  }

  function openLightbox(number, opener) {
    const sourceImg = photoByNumber.get(number);
    if (!sourceImg?.dataset.loadedSrc || !lightbox) return;
    lastOpener = opener || document.activeElement;
    lightbox.setAttribute('aria-hidden', 'false');
    lightbox.classList.add('is-open');
    document.body.classList.add('lightbox-open');
    setLightboxPhoto(number, false);
    closeButton?.focus({ preventScroll: true });
    const preload = new Image();
    const numbers = availableNumbers();
    const index = numbers.indexOf(number);
    const next = numbers[(index + 1) % numbers.length];
    if (next && photoByNumber.get(next)?.dataset.loadedSrc) preload.src = photoByNumber.get(next).dataset.loadedSrc;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open', 'is-changing');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    lightboxImage?.classList.remove('is-ready');
    window.clearTimeout(imageChangeTimer);
    if (lastOpener && typeof lastOpener.focus === 'function') lastOpener.focus({ preventScroll: true });
  }

  function moveLightbox(direction) {
    const numbers = availableNumbers();
    if (numbers.length < 2) return;
    let index = numbers.indexOf(activeNumber);
    index = (index + direction + numbers.length) % numbers.length;
    setLightboxPhoto(numbers[index], true);
  }

  document.querySelectorAll('[data-open-photo]').forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(Number(trigger.dataset.openPhoto), trigger));
  });
  closeButton?.addEventListener('click', closeLightbox);
  prevButton?.addEventListener('click', () => moveLightbox(-1));
  nextButton?.addEventListener('click', () => moveLightbox(1));
  lightbox?.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (event) => {
    if (!lightbox?.classList.contains('is-open')) return;
    if (event.key === 'Escape') { event.preventDefault(); closeLightbox(); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); moveLightbox(-1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); moveLightbox(1); }
  });
  lightbox?.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0]?.clientX ?? null; }, { passive: true });
  lightbox?.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    if (Math.abs(delta) > 45) moveLightbox(delta < 0 ? 1 : -1);
    touchStartX = null;
  }, { passive: true });

  // A subtle full-screen exit curtain when returning to the portfolio.
  document.querySelectorAll('a.cinematic-link[href]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;
      event.preventDefault();
      const curtain = document.querySelector('.page-curtain');
      const label = link.dataset.transitionLabel || 'JAP STUDIO';
      const span = curtain?.querySelector('span');
      if (span) span.textContent = label;
      document.body.classList.add('is-leaving');
      window.setTimeout(() => { window.location.href = destination.href; }, 620);
    });
  });

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
