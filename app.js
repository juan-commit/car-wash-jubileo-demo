import { combos, addSlots, todayInManagua, mapUrl } from './catalog.js';
import { addDemoReservation } from './demo-store.js';

const form = document.querySelector('#reserva');
const fields = form.elements;
const exampleButton = document.querySelector('#ejemplo-reserva');
const notice = document.querySelector('#reserva-estado');
const catalog = document.querySelector('#catalogo');
fields.date.min = todayInManagua();
fields.service.add(new Option('Elegí un combo', ''));
addSlots(fields.slot);

for (const combo of combos) {
  fields.service.add(new Option(combo.name, combo.id));
  const card = document.createElement('article');
  card.className = 'card combo-card';
  card.innerHTML = '<div class="copy"><h3></h3><p class="price"></p><p class="detail"></p><div class="actions"><button type="button" class="choose-combo">Elegir combo</button><a class="outline wa-cta" target="_blank" rel="noopener"><img class="wa-icon" src="./assets/whatsapp.svg" alt="" width="20" height="20">Cotizá por WhatsApp</a></div></div>';
  card.querySelector('h3').textContent = combo.name;
  card.querySelector('.price').textContent = 'C$' + combo.price;
  card.querySelector('.detail').textContent = combo.detail;
  const quote = card.querySelector('.wa-cta');
  quote.setAttribute('aria-label', 'Cotizar combo: ' + combo.name);
  const message = 'Hola, Car Wash Jubileo. Quisiera cotizar el combo a domicilio para ' + combo.name.toLocaleLowerCase('es-NI') + '.';
  quote.href = 'https://wa.me/50582331366?text=' + encodeURIComponent(message);
  const choose = card.querySelector('button');
  choose.setAttribute('aria-label', 'Elegir combo: ' + combo.name);
  choose.addEventListener('click', () => {
    fields.service.value = combo.id;
    document.querySelector('#reservas').scrollIntoView();
    fields.name.focus({ preventScroll: true });
  });
  catalog.append(card);
}

exampleButton.addEventListener('click', () => {
  const tomorrow = new Date(todayInManagua() + 'T12:00:00Z');
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const example = {
    name: 'Ana Demo', phone: '0000 0000', service: fields.service.value || 'carro', sector: 'Veracruz',
    address: 'Frente al parque de ejemplo, portón azul', pin: '',
    date: tomorrow.toISOString().slice(0, 10), slot: '10:00–12:00',
  };
  for (const [name, value] of Object.entries(example)) fields[name].value = value;
  notice.textContent = 'Datos de ejemplo cargados. Registrá la solicitud para verla en la agenda.';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const row = Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, value.trim()]));
  if (row.pin && !mapUrl(row.pin)) {
    notice.textContent = 'Ingresá un enlace de ubicación que comience con https:// o http://.';
    return;
  }
  try {
    if (addDemoReservation({ ...row, id: crypto.randomUUID() })) {
      form.reset();
      notice.textContent = 'Solicitud pendiente guardada en la agenda de este navegador.';
    } else {
      notice.textContent = 'Revisá el teléfono, la dirección, la fecha y la franja.';
    }
  } catch {
    notice.textContent = 'No se pudo guardar la solicitud en este navegador.';
  }
});
notice.textContent = '';
exampleButton.disabled = false;
form.querySelector('button[type=submit]').disabled = false;

// El hero y la navegación llenan juntos la primera pantalla.
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
function sizeHero() {
  hero.style.setProperty('--header-height', header.getBoundingClientRect().height + 'px');
}
sizeHero();
new ResizeObserver(sizeHero).observe(header);

const motion = matchMedia('(prefers-reduced-motion: reduce)');
let currentPhoto = 0;
let rotationTimer;
let heroVisible = false;
let rotationPaused = false;
const photos = [...hero.querySelectorAll('.hero-media img')];
const pauseRotation = hero.querySelector('.hero-motion');

function scheduleRotation() {
  clearTimeout(rotationTimer);
  if (motion.matches || rotationPaused || !heroVisible || document.hidden) return;
  rotationTimer = setTimeout(() => {
    const nextPhoto = (currentPhoto + 1) % photos.length;
    photos.forEach((photo, index) => {
      photo.classList.toggle('is-leaving', index === currentPhoto);
      photo.classList.toggle('is-current', index === nextPhoto);
    });
    currentPhoto = nextPhoto;
    scheduleRotation();
  }, 5600);
}

new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  scheduleRotation();
}).observe(hero);
function updateMotionPreference() {
  pauseRotation.hidden = motion.matches;
  scheduleRotation();
}
motion.addEventListener('change', updateMotionPreference);
document.addEventListener('visibilitychange', scheduleRotation);
pauseRotation.addEventListener('click', () => {
  rotationPaused = !rotationPaused;
  pauseRotation.setAttribute('aria-pressed', String(rotationPaused));
  scheduleRotation();
});
updateMotionPreference();

const titles = document.querySelectorAll('.section h2, .promo-title');
const revealTitles = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.classList.remove('title-awaiting-scroll');
    revealTitles.unobserve(target);
  }
}, { threshold: .2, rootMargin: '0px 0px -4% 0px' });

for (const title of titles) {
  title.classList.add('title-awaiting-scroll');
  revealTitles.observe(title);
}
