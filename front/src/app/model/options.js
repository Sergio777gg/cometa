export const TASK_STATUSES = {
  pending: 'Pendiente',
  progress: 'En curso',
  done: 'Completada',
};

export const PRIORITIES = {
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
};

export const PROJECT_STATUSES = {
  active: 'Activo',
  paused: 'En pausa',
  done: 'Finalizado',
};

export const PROJECT_STATUS_TONES = { active: 'green', paused: 'amber', done: 'slate' };

export const ROLES = {
  administrator: 'administrator',
  leader: 'leader',
  member: 'member',
};

export const ROLE_LABELS = {
  administrator: 'Administrador',
  leader: 'Líder de proyecto',
  member: 'Integrante',
};

export function taskStatusOptions(status) {
  if (status !== 'done') return TASK_STATUSES;
  return { progress: TASK_STATUSES.progress, done: TASK_STATUSES.done };
}
