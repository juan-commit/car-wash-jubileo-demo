export const combos = [
  { id: 'carro', name: 'Carro pequeño', price: 700, detail: 'Pasteado, limpieza interior con espuma y vapor y lavado exterior con shampoo.' },
  { id: 'camioneta', name: 'Camioneta doble cabina', price: 900, detail: 'Pasteado, limpieza interior con espuma y vapor y lavado exterior con shampoo.' },
  { id: 'moto', name: 'Moto', price: 300, detail: 'Lavado exterior con pulido y limpieza del motor con vapor.' },
];

export const slots = ['08:00–10:00', '10:00–12:00', '13:00–15:00', '15:00–17:00'];

export function addSlots(select, placeholder = 'Elegí una franja') {
  select.add(new Option(placeholder, ''));
  for (const slot of slots) select.add(new Option(slot, slot));
}

export function dateLabel(date) {
  return new Intl.DateTimeFormat('es-NI', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
}

export function todayInManagua() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Managua', dateStyle: 'short' }).format(new Date());
}

export function mapUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}
