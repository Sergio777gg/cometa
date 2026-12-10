import { ROLES } from './options.js';

export function canCreateProject(user) {
  return user?.role === ROLES.administrator;
}

export function canManageProject(user, project) {
  if (!project) return false;
  return canCreateProject(user) || (user?.role === ROLES.leader && project.leaderId === user.id);
}

export function canChangeTaskStatus(user, project, task) {
  if (!user || !project) return false;

  return (
    canManageProject(user, project) ||
    (task.assigneeId === user.id && project.memberIds.includes(user.id))
  );
}
