const header=document.getElementById('siteHeader');
let lastY=window.scrollY;
window.addEventListener('scroll',()=>{const y=window.scrollY;header.classList.toggle('scrolled',y>30);if(y>150&&y>lastY+3)header.classList.add('hidden');else if(y<lastY-3)header.classList.remove('hidden');lastY=y;},{passive:true});
const toggle=document.getElementById('menuToggle');
const nav=document.querySelector('.main-nav');
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));
let lang='es';
document.getElementById('langSwitch').addEventListener('click',()=>{lang=lang==='es'?'en':'es';document.documentElement.lang=lang;document.querySelectorAll('[data-es][data-en]').forEach(el=>{el.textContent=el.dataset[lang];});document.getElementById('langSwitch').innerHTML=lang==='es'?'ES <span>/</span> EN':'EN <span>/</span> ES';});
document.getElementById('year').textContent=new Date().getFullYear();


// Retrato de José Ángel Pereira: busca el nombre exacto tanto en assets como en la raíz.
(() => {
  const portrait = document.querySelector('[data-about-portrait]');
  if (!portrait) return;

  const fileName = 'granada joseangelpereira foto fotografo jaen.png';
  const encodedName = encodeURIComponent(fileName);
  const candidates = [
    `./assets/${encodedName}`,
    `./${encodedName}`,
    `./assets/${encodedName.replace(/\.png$/i, '.PNG')}`,
    `./${encodedName.replace(/\.png$/i, '.PNG')}`
  ];

  let attempt = 0;
  const tryNext = () => {
    if (attempt >= candidates.length) {
      portrait.closest('.about-image')?.classList.add('about-image--unavailable');
      return;
    }
    const next = candidates[attempt++];
    portrait.src = `${next}?v=20261208-about2`;
  };

  portrait.addEventListener('error', tryNext);
  portrait.src = `${candidates[attempt++]}?v=20261208-about2`;
})();
