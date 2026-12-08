(() => {
  'use strict';

  const body = document.body;
  window.setTimeout(() => body.classList.remove('is-entering'), 720);

  const photoImages = [...document.querySelectorAll('img[data-photo-index]')];
  const photoByNumber = new Map(photoImages.map((img) => [Number(img.dataset.photoIndex), img]));
  const photoNumbers = [...photoByNumber.keys()].filter((n) => Number.isInteger(n) && n >= 1 && n <= 15).sort((a,b) => a-b);

  function markLoaded(img) {
    if (!img || !img.naturalWidth) return;
    img.dataset.loadedSrc = img.currentSrc || img.src;
    img.classList.add('is-loaded');
    img.classList.remove('eh-image-missing');
    img.closest('button')?.classList.remove('is-missing');
    img.closest('.eh-stage')?.classList.remove('is-missing');
  }

  function markMissing(img) {
    if (!img) return;
    img.classList.add('eh-image-missing');
    const number = Number(img.dataset.photoIndex);
    const label = `No se encuentra la fotografía ${number}. Comprueba que ${number}.jpg esté en la raíz del repositorio o dentro de assets.`;
    const trigger = img.closest('button');
    trigger?.classList.add('is-missing');
    if (trigger) {
      trigger.dataset.errorLabel = label;
      trigger.setAttribute('aria-label', label);
    }
    img.closest('.eh-stage')?.classList.add('is-missing');
    console.error(`JAP Studio: no se pudo cargar ${img.getAttribute('src')}`);
  }

  // The user's GitHub link confirms that 1.jpg is stored in the repository root.
  // Root is therefore the primary path in the HTML. If an individual file is instead
  // inside /assets, retry that location once, without starting duplicate requests.
  photoImages.forEach((img) => {
    img.addEventListener('load', () => markLoaded(img));
    img.addEventListener('error', () => {
      const number = Number(img.dataset.photoIndex);
      if (!img.dataset.assetsFallbackTried && /^\.\/\d+\.jpg(?:\?|$)/.test(img.getAttribute('src') || '')) {
        img.dataset.assetsFallbackTried = 'true';
        img.src = `./assets/${number}.jpg?v=jap-root-gallery-r4`;
        return;
      }
      markMissing(img);
    });
    // A lazy image can be complete before its deferred request begins.
    if (img.complete && img.naturalWidth > 0) markLoaded(img);
    else if (img.complete && img.naturalWidth === 0 && img.loading !== 'lazy' && img.currentSrc) {
      const number = Number(img.dataset.photoIndex);
      img.dataset.assetsFallbackTried = 'true';
      img.src = `./assets/${number}.jpg?v=jap-root-gallery-r4`;
    }
  });

  // Revelado de las escenas al entrar en la zona central de la pantalla.
  const stages = [...document.querySelectorAll('.eh-stage')];
  const ending = document.querySelector('.eh-ending');
  if ('IntersectionObserver' in window) {
    body.classList.add('eh-js');
    const sceneObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '-14% 0px -14% 0px' });
    [...stages, ...(ending ? [ending] : [])].forEach((scene) => sceneObserver.observe(scene));
  } else {
    [...stages, ...(ending ? [ending] : [])].forEach((scene) => scene.classList.add('is-visible'));
  }

  // Barra de progreso de lectura.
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

  // Visor inmersivo. Utiliza la misma URL de la imagen de la secuencia para aprovechar la caché del navegador.
  const lightbox = document.getElementById('ehLightbox');
  const lightboxImage = document.getElementById('ehLightboxImage');
  const currentLabel = document.getElementById('ehLightboxCurrent');
  const closeButton = document.getElementById('ehLightboxClose');
  const prevButton = document.getElementById('ehLightboxPrev');
  const nextButton = document.getElementById('ehLightboxNext');
  let activeNumber = 1;
  let lastOpener = null;
  let loadToken = 0;
  let touchStartX = null;

  function waitForSource(img) {
    if (!img) return Promise.resolve(false);
    img.loading = 'eager';
    if (img.complete) return Promise.resolve(img.naturalWidth > 0);
    return new Promise((resolve) => {
      const finish = () => resolve(img.naturalWidth > 0);
      img.addEventListener('load', finish, { once: true });
      img.addEventListener('error', finish, { once: true });
      if (img.complete) finish();
    });
  }

  async function setLightboxPhoto(number, animate = true) {
    const img = photoByNumber.get(number);
    if (!img || !lightboxImage) return;
    const token = ++loadToken;
    activeNumber = number;
    if (currentLabel) currentLabel.textContent = String(number).padStart(2, '0');
    lightbox?.classList.toggle('is-changing', animate);
    lightboxImage.classList.remove('is-ready');
    const loaded = await waitForSource(img);
    if (token !== loadToken) return;
    if (!loaded) {
      lightbox?.classList.remove('is-changing');
      lightboxImage.alt = `No se ha podido cargar la fotografía ${number} de El Hueco`;
      return;
    }
    const source = img.currentSrc || img.src;
    lightboxImage.onload = () => {
      if (token !== loadToken) return;
      lightboxImage.classList.add('is-ready');
      lightbox?.classList.remove('is-changing');
    };
    lightboxImage.onerror = () => {
      if (token === loadToken) lightbox?.classList.remove('is-changing');
    };
    lightboxImage.src = source;
    lightboxImage.alt = `Fotografía ${number} de 15 del proyecto El Hueco ampliada`;
    if (lightboxImage.complete && lightboxImage.naturalWidth > 0) {
      try { await lightboxImage.decode(); } catch (_) {}
      if (token === loadToken) {
        lightboxImage.classList.add('is-ready');
        lightbox?.classList.remove('is-changing');
      }
    }
  }

  function openLightbox(number, opener) {
    if (!photoByNumber.has(number) || !lightbox) return;
    lastOpener = opener || document.activeElement;
    lightbox.setAttribute('aria-hidden', 'false');
    lightbox.classList.add('is-open');
    body.classList.add('lightbox-open');
    setLightboxPhoto(number, false);
    closeButton?.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lightbox) return;
    ++loadToken;
    lightbox.classList.remove('is-open', 'is-changing');
    lightbox.setAttribute('aria-hidden', 'true');
    body.classList.remove('lightbox-open');
    lightboxImage?.classList.remove('is-ready');
    if (lastOpener && typeof lastOpener.focus === 'function') lastOpener.focus({ preventScroll: true });
  }

  function moveLightbox(direction) {
    if (photoNumbers.length < 2) return;
    const index = photoNumbers.indexOf(activeNumber);
    const nextIndex = (index + direction + photoNumbers.length) % photoNumbers.length;
    setLightboxPhoto(photoNumbers[nextIndex], true);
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

  // Cortinilla cinematográfica al salir del proyecto hacia el portfolio.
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
      body.classList.add('is-leaving');
      window.setTimeout(() => { window.location.href = destination.href; }, 950);
    });
  });

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
