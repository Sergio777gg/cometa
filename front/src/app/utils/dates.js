const shortDate = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });
const longDate = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

export function daysFromToday(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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
