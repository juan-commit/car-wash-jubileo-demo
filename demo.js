import { combos, addSlots, dateLabel, todayInManagua, mapUrl } from './catalog.js';
import { demoReservations, updateDemoReservation } from './demo-store.js';

const find = id => document.getElementById(id);
const login = find('login');
const notice = find('aviso');
const filters = [find('filtro-fecha'), find('filtro-franja'), find('filtro-sector')];
const session = 'jubileo.demo.admin';
const isSignedIn = () => sessionStorage.getItem(session) === '1';
const effectiveDate = row => row.plannedDate ?? row.date;
const effectiveSlot = row => row.plannedSlot ?? row.slot;
addSlots(filters[1], 'Todas las franjas');

function node(tag, text = '', classes = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  if (classes) element.className = classes;
  return element;
}

function update(id, status, schedule) {
  if (!isSignedIn()) return;
  try {
    notice.textContent = updateDemoReservation(id, status, schedule)
      ? (status === 'Cancelada' ? 'Visita cancelada.' : 'Plan de visita guardado.')
      : 'No se pudo guardar el cambio. Revisá la fecha y la franja.';
    refresh();
  } catch {
    notice.textContent = 'No se pudo guardar el cambio en este navegador.';
  }
}

function scheduleForm(row) {
  const form = node('form', '', 'visit-plan');
  const date = node('input');
  date.type = 'date';
  date.min = todayInManagua();
  date.required = true;
  date.value = effectiveDate(row);
  const slot = node('select');
  slot.required = true;
  addSlots(slot);
  slot.value = effectiveSlot(row);
  const dateLabel = node('label', 'Fecha de visita');
  const slotLabel = node('label', 'Franja de visita');
  dateLabel.append(date);
  slotLabel.append(slot);
  const confirm = node('button', row.status === 'Pendiente' ? 'Confirmar visita' : 'Guardar reprogramación');
  form.append(dateLabel, slotLabel, confirm);
  form.addEventListener('submit', event => {
    event.preventDefault();
    update(row.id, 'Confirmada', { date: date.value, slot: slot.value });
  });
  return form;
}

function whatsappRecipient(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits === '00000000' || digits === '50500000000') return '';
  if (phone.trim().startsWith('+')) return /^[1-9]\d{7,14}$/.test(digits) ? digits : '';
  if (/^505\d{8}$/.test(digits)) return digits;
  return /^\d{8}$/.test(digits) ? '505' + digits : '';
}

function render(row) {
  const name = combos.find(combo => combo.id === row.service)?.name ?? 'Servicio';
  const card = node('article', '', 'appointment demo-appointment');
  const top = node('div', '', 'appointment-top');
  top.append(node('h3', row.name), node('span', row.status, 'appointment-status'));
  const time = dateLabel(effectiveDate(row)) + ' · ' + effectiveSlot(row);
  card.append(top, node('p', name + ' · ' + row.phone),
    node('p', 'Sector: ' + row.sector), node('p', 'Dirección: ' + row.address),
    node('p', 'Preferencia: ' + dateLabel(row.date) + ' · ' + row.slot));
  if (row.plannedDate) card.append(node('p', 'Plan: ' + time));
  const pin = mapUrl(row.pin);
  if (pin) {
    const anchor = node('a', 'Ver pin de la visita', 'pin-link');
    anchor.href = pin;
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    card.append(anchor);
  }
  if (row.status === 'Cancelada') return card;
  card.append(scheduleForm(row));
  const actions = node('div', '', 'actions');
  if (row.status === 'Confirmada') {
    const reply = node('button', 'Previsualizar WhatsApp', 'outline');
    reply.onclick = () => {
      const message = 'Hola, ' + row.name + '. Car Wash Jubileo confirma tu visita para ' +
        name + ' el ' + time + '. Sector: ' + row.sector + '. Dirección: ' + row.address + (pin ? '. Pin: ' + pin : '.');
      find('texto-mensaje').textContent = message;
      const recipient = whatsappRecipient(row.phone);
      const link = find('abrir-whatsapp');
      link.hidden = !recipient;
      find('whatsapp-sin-numero').hidden = Boolean(recipient);
      if (recipient) {
        link.href = 'https://wa.me/' + recipient + '?text=' + encodeURIComponent(message);
      } else {
        link.removeAttribute('href');
      }
      find('mensaje').showModal();
    };
    actions.append(reply);
  }
  const cancel = node('button', 'Cancelar visita', 'outline');
  cancel.onclick = () => update(row.id, 'Cancelada');
  actions.append(cancel);
  card.append(actions);
  return card;
}

function refresh() {
  const signedIn = isSignedIn();
  find('acceso').hidden = signedIn;
  find('agenda').hidden = !signedIn;
  const cards = find('citas');
  cards.replaceChildren();
  if (!signedIn) return;
  try {
    const rows = demoReservations();
    const [date, slot, sector] = filters.map(filter => filter.value.trim());
    const visible = rows.filter(row =>
      (!date || effectiveDate(row) === date) && (!slot || effectiveSlot(row) === slot) &&
      row.sector.toLocaleLowerCase('es').includes(sector.toLocaleLowerCase('es'))
    ).sort((a, b) => (effectiveDate(a) + effectiveSlot(a)).localeCompare(effectiveDate(b) + effectiveSlot(b)) || a.sector.localeCompare(b.sector, 'es'));
    if (!visible.length) {
      cards.textContent = rows.length ? 'No hay visitas que coincidan con los filtros.' : 'Todavía no hay visitas. Registrá una solicitud desde la landing.';
      return;
    }
    cards.replaceChildren(...visible.map(render));
  } catch {
    notice.textContent = 'No se pudo leer la agenda de este navegador.';
  }
}

find('ejemplo').onclick = () => {
  login.elements.user.value = 'admin';
  login.elements.password.value = 'jubileo-demo';
};
login.onsubmit = event => {
  event.preventDefault();
  if (login.elements.user.value.trim() !== 'admin' || login.elements.password.value !== 'jubileo-demo') {
    notice.textContent = 'Revisá el usuario y la contraseña de la demo.';
    return;
  }
  notice.textContent = '';
  sessionStorage.setItem(session, '1');
  login.reset();
  refresh();
};
find('salir').onclick = () => {
  sessionStorage.removeItem(session);
  for (const filter of filters) filter.value = '';
  notice.textContent = '';
  refresh();
};
find('actualizar').onclick = refresh;
for (const filter of filters) filter.addEventListener('input', refresh);
window.addEventListener('storage', refresh);
refresh();
