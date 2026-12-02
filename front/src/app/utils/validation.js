import { PRIORITIES, PROJECT_STATUSES, ROLES, TASK_STATUSES } from '../model/options.js';
import { daysFromToday } from './dates.js';

export function validateProject(project, tasks, users) {
  const errors = {};

  if (project.name.trim().length < 3 || project.name.trim().length > 60) {
    errors.name = 'Escribe un nombre de 3 a 60 caracteres.';
  }
  if (project.description.trim().length > 300) {
    errors.description = 'La descripción admite hasta 300 caracteres.';
  }
  if (!Object.hasOwn(PROJECT_STATUSES, project.status)) {
    errors.status = 'Selecciona un estado válido.';
  }
  if (!users.some((user) => user.id === project.leaderId && user.role === ROLES.leader)) {
    errors.leaderId = 'Selecciona un líder de proyecto.';
  }
  if (project.memberIds.length === 0) {
    errors.memberIds = 'Selecciona al menos un integrante.';
  }
  const assignedTask = tasks.find(
    (task) =>
      task.projectId === project.id && task.assigneeId && !project.memberIds.includes(task.assigneeId),
  );
  if (assignedTask) {
    errors.memberIds = `Reasigna primero la tarea «${assignedTask.title}» para retirar a su responsable.`;
  }
  return errors;
}

export function validateTask(task, projects) {
  const errors = {};
  const project = projects.find((item) => item.id === task.projectId);

  if (task.title.trim().length < 3 || task.title.trim().length > 80) {
    errors.title = 'Escribe un título de 3 a 80 caracteres.';
  }
  if (task.description.trim().length > 300) {
    errors.description = 'La descripción admite hasta 300 caracteres.';
  }
  if (!project) errors.projectId = 'Selecciona un proyecto.';
  if (task.assigneeId && !project?.memberIds.includes(task.assigneeId)) {
    errors.assigneeId = 'Selecciona a una persona que pertenezca al proyecto.';
  }
  if (!Object.hasOwn(TASK_STATUSES, task.status)) errors.status = 'Selecciona un estado válido.';
  if (!Object.hasOwn(PRIORITIES, task.priority)) errors.priority = 'Selecciona una prioridad válida.';
  if (!task.dueDate) {
    errors.dueDate = 'Selecciona una fecha límite.';
  } else if (task.dueDate < (task.createdAt || daysFromToday())) {
    errors.dueDate = 'La fecha límite debe ser igual o posterior a la fecha de creación.';
  }
  return errors;
}
