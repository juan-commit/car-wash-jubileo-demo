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
  card.className = 'card';
  card.innerHTML = '<div class="copy"><h3></h3><p class="price"></p><p class="detail"></p><div class="actions"><a class="button wa-cta" target="_blank" rel="noopener"><img class="wa-icon" src="./assets/whatsapp.svg" alt="" width="20" height="20">Cotizá por WhatsApp</a><button type="button" class="outline">Elegir combo</button></div></div>';
  card.querySelector('h3').textContent = combo.name;
  card.querySelector('.price').textContent = 'C$' + combo.price;
  card.querySelector('.detail').textContent = combo.detail;
  const quote = card.querySelector('.wa-cta');
  const message = 'Hola, Car Wash Jubileo. Quisiera cotizar el combo a domicilio para ' + combo.name.toLocaleLowerCase('es-NI') + '.';
  quote.href = 'https://wa.me/50582331366?text=' + encodeURIComponent(message);
  card.querySelector('button').addEventListener('click', () => {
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
    name: 'Ana Demo', phone: '0000 0000', service: 'carro', sector: 'Veracruz',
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
