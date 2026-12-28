const nav = document.getElementById('nav');
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');

const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => setMenu(menu.hidden));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('in'));
}

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCap = document.getElementById('lightboxCap');
document.querySelectorAll('.shot').forEach((btn) => {
  btn.addEventListener('click', () => {
    lightboxImg.src = btn.dataset.full;
    lightboxImg.alt = btn.dataset.cap || '';
    lightboxCap.textContent = btn.dataset.cap || '';
    lightbox.showModal();
  });
});
document.getElementById('lightboxClose').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

const form = document.getElementById('ideaForm');
document.querySelectorAll('[data-tipo]').forEach((link) => {
  link.addEventListener('click', () => {
    const input = form.querySelector('input[name="tipo"][value="' + link.dataset.tipo + '"]');
    if (input) input.checked = true;
  });
});

const labels = {
  tatuaggio: 'un tatuaggio',
  piercing: 'un piercing',
  evento: 'un evento',
  regalo: 'un buono regalo'
};

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const tipo = data.get('tipo') || 'tatuaggio';
  const lines = ['Ciao tuttunTRATTO, vorrei parlarvi di ' + labels[tipo] + '.'];
  const idea = String(data.get('idea') || '').trim();
  const zona = String(data.get('zona') || '').trim();
  const dim = String(data.get('dim') || '').trim();
  const rif = String(data.get('rif') || '').trim();
  if (idea) lines.push('Idea: ' + idea);
  if (zona) lines.push('Zona: ' + zona);
  if (dim) lines.push('Dimensioni: ' + dim);
  if (rif) lines.push('Riferimenti: ' + rif);
  const url = 'https://wa.me/393517888173?text=' + encodeURIComponent(lines.join('\n'));
  window.open(url, '_blank', 'noopener');
});
