import { ROLES } from './options.js';

export function canCreateProject(user) {
  return user?.role === ROLES.administrator;
}

export function canViewProject(user, project) {
  return canManageProject(user, project) || project.memberIds.includes(user?.id);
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

export function viewWorkspace(workspace, user) {
  const projects = workspace.projects.filter((project) => canViewProject(user, project));
  const projectsById = new Map(projects.map((project) => [project.id, project]));
  const tasks = workspace.tasks.filter((task) => {
    const project = projectsById.get(task.projectId);
    return project && (canManageProject(user, project) || task.assigneeId === user.id);
  });
  return { ...workspace, projects, tasks };
}
