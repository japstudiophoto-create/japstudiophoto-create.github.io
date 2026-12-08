(() => {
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
