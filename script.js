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


// Retrato de José Ángel Pereira: buscar primero en assets y después en la raíz del sitio.
(() => {
  const portrait = document.querySelector('[data-about-portrait]');
  if (!portrait) return;
  const encodedName = 'granada%20joseangelpereira%20foto%20fotografo%20jaen';
  const candidates = [
    `./assets/${encodedName}.png`,
    `./${encodedName}.png`,
    `./assets/${encodedName}.PNG`,
    `./${encodedName}.PNG`
  ];
  let index = 0;
  portrait.addEventListener('error', () => {
    index += 1;
    if (index < candidates.length) {
      portrait.src = `${candidates[index]}?v=20261208-about1`;
    } else {
      portrait.closest('.about-image')?.classList.add('about-image--unavailable');
    }
  });
  portrait.src = `${candidates[index]}?v=20261208-about1`;
})();
