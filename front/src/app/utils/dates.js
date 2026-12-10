const shortDate = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });
const longDate = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
const bogotaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function daysFromToday(offset = 0) {
  const parts = Object.fromEntries(bogotaDate.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  const date = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day) + offset));
  return date.toISOString().slice(0, 10);
}

export function formatDate(date) {
  return shortDate.format(new Date(`${date}T12:00:00`));
}

export function formatToday() {
  return longDate.format(new Date());
}

export function isOverdue(task) {
  return task.status !== 'done' && task.dueDate < daysFromToday();
}
