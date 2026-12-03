import { combos, slots, todayInManagua, mapUrl } from './catalog.js';

const key = 'jubileo.demo.visitas.v1';

export function demoReservations() {
  return JSON.parse(localStorage.getItem(key) ?? '[]');
}

function save(rows) {
  localStorage.setItem(key, JSON.stringify(rows));
}

function validSchedule(date, slot) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= todayInManagua() &&
    !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date && slots.includes(slot);
}

export function addDemoReservation(row) {
  if (!row.name || row.phone.replace(/\D/g, '').length < 8 || !row.sector || !row.address ||
      !combos.some(combo => combo.id === row.service) || !validSchedule(row.date, row.slot) ||
      (row.pin && !mapUrl(row.pin))) return false;
  const rows = demoReservations();
  if (rows.some(existing => existing.id === row.id)) return false;
  save([{ ...row, status: 'Pendiente' }, ...rows]);
  return true;
}

export function updateDemoReservation(id, status, schedule) {
  const rows = demoReservations();
  const row = rows.find(item => item.id === id);
  if (!row || row.status === 'Cancelada') return false;
  if (status === 'Confirmada') {
    if (!validSchedule(schedule.date, schedule.slot)) return false;
    row.plannedDate = schedule.date;
    row.plannedSlot = schedule.slot;
  } else if (status !== 'Cancelada') {
    return false;
  }
  row.status = status;
  save(rows);
  return true;
}
