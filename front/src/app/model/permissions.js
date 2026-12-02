import { ROLES } from './options.js';

export function canCreateProject(user) {
  return user?.role === ROLES.administrator;
}

export function canViewProject(user, project) {
  return canCreateProject(user) || project.memberIds.includes(user?.id);
}

export function canManageProject(user, project) {
  return canCreateProject(user) || (user?.role === ROLES.leader && canViewProject(user, project));
}

export function viewWorkspace(workspace, user) {
  const projects = workspace.projects.filter((project) => canViewProject(user, project));
  const projectIds = new Set(projects.map((project) => project.id));
  const tasks = workspace.tasks.filter(
    (task) =>
      projectIds.has(task.projectId) && (user.role !== ROLES.member || task.assigneeId === user.id),
  );
  return { ...workspace, projects, tasks };
}
