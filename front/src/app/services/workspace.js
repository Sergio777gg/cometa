import { createDemoWorkspace } from '../data/demo.js';
import { ROLES } from '../model/options.js';

const STORAGE_KEY = 'rumbo-workspace-v1';

export async function loadWorkspace() {
  // Simula una consulta inicial. Al integrar la API, aquí irá la petición HTTP.
  await new Promise((resolve) => setTimeout(resolve, 250));
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return createDemoWorkspace();

  const workspace = JSON.parse(saved);
  if (
    !workspace ||
    !Array.isArray(workspace.projects) ||
    !Array.isArray(workspace.tasks) ||
    !Array.isArray(workspace.users) ||
    workspace.users.length === 0
  ) {
    throw new Error('Los datos guardados tienen un formato inválido.');
  }
  const leaders = workspace.users.filter((user) => user.role === ROLES.leader);
  if (!leaders.length) throw new Error('No hay perfiles de líder disponibles.');

  // Completa los proyectos guardados antes de incorporar leaderId.
  const projects = workspace.projects.map((project) => {
    if (leaders.some((leader) => leader.id === project.leaderId)) return project;
    const leader = leaders.find((candidate) => project.memberIds.includes(candidate.id)) ?? leaders[0];
    return { ...project, leaderId: leader.id };
  });
  return { ...workspace, projects };
}

export function saveWorkspace(workspace) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
}
