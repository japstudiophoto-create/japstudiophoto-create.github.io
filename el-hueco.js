/* JAP Studio · El Hueco
   Carga directa de assets/1.jpg ... assets/15.jpg.
   Sin dependencia de la API de GitHub: la galería también funciona con JavaScript mínimo. */
(() => {
  'use strict';

  const CACHE_VERSION = '20261208f';
  const extensions = ['jpg', 'JPG', 'jpeg', 'JPEG', 'png', 'PNG', 'webp', 'WEBP'];
  const folders = ['./assets/', './Assets/', './assets/el-hueco/', './assets/El-Hueco/', './'];

  function candidatesFor(number) {
    const padded = String(number).padStart(2, '0');
    const result = [];
    for (const folder of folders) {
      for (const fileBase of [String(number), padded]) {
        for (const extension of extensions) result.push(`${folder}${fileBase}.${extension}`);
      }
    }
    return [...new Set(result)];
  }

  function markMissing(img, number) {
    img.classList.remove('is-loaded');
    img.classList.add('eh-image-missing');
    img.removeAttribute('src');
    const frame = img.closest('.eh-frame');
    if (frame) {
      frame.classList.add('eh-frame--missing');
      frame.dataset.missingLabel = `No se ha encontrado ${number}.jpg. Comprueba que esté dentro de assets.`;
    }
  }

  function loadImage(img, number) {
    const candidates = candidatesFor(number);
    let position = 0;
    img.onload = () => {
      img.classList.remove('eh-image-missing');
      img.classList.add('is-loaded');
      const frame = img.closest('.eh-frame');
      if (frame) {
        frame.classList.remove('eh-frame--missing');
        delete frame.dataset.missingLabel;
      }
    };
    img.onerror = () => {
      position += 1;
      if (position >= candidates.length) {
        markMissing(img, number);
        return;
      }
      img.src = `${candidates[position]}?v=${CACHE_VERSION}`;
    };
    // Primera ruta esperada: assets/1.jpg ... assets/15.jpg.
    img.src = `${candidates[0]}?v=${CACHE_VERSION}`;
  }

  document.querySelectorAll('img[data-photo-index]').forEach((img) => {
    const number = Number(img.dataset.photoIndex);
    if (Number.isInteger(number) && number >= 1 && number <= 15) loadImage(img, number);
    else markMissing(img, img.dataset.photoIndex || '?');
  });

  const stages = document.querySelectorAll('.eh-stage');
  if (!('IntersectionObserver' in window)) {
    stages.forEach((stage) => stage.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    // Activate entrance transitions only after the observer is ready.
    document.body.classList.add('gallery-js');
    stages.forEach((stage) => observer.observe(stage));
  }
})();
