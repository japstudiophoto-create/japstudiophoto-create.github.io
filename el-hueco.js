(() => {
  // Las fotografías pueden estar en /assets o en la raíz si se subieron allí por error.
  // También contempla extensiones en mayúsculas y formatos JPEG/PNG/WebP.
  document.querySelectorAll('img[data-photo-index]').forEach((img) => {
    const number = img.dataset.photoIndex;
    const extensions = ['jpg', 'JPG', 'jpeg', 'JPEG', 'png', 'PNG', 'webp', 'WEBP'];
    const folders = ['./assets/', './', './Assets/', './assets/assets/'];
    const candidates = folders.flatMap((folder) => extensions.map((extension) => `${folder}${number}.${extension}`));
    let candidateIndex = 0;

    img.addEventListener('error', () => {
      if (candidateIndex < candidates.length) {
        img.src = candidates[candidateIndex++];
        return;
      }
      img.classList.add('eh-image-missing');
      const frame = img.closest('.eh-frame');
      if (frame) {
        frame.classList.add('eh-frame--missing');
        frame.dataset.missingLabel = `FOTOGRAFÍA ${number} · NO SE ENCUENTRA EL ARCHIVO`;
      }
    });

    // La primera tentativa siempre respeta la estructura prevista de la web.
    img.src = candidates[candidateIndex++];
  });

  const stages = document.querySelectorAll('.eh-stage');
  if (!('IntersectionObserver' in window)) {
    stages.forEach((stage) => stage.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  stages.forEach((stage) => observer.observe(stage));
})();
