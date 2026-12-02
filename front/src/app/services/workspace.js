import { createDemoWorkspace } from '../data/demo.js';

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
  return workspace;
}

export function saveWorkspace(workspace) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
}
