import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import type { User } from '../auth/auth';

export interface ProjectOwner {
  id: string;
  leaderId: string;
}

export const projectManager = "($2 = 'administrator' OR ($2 = 'leader' AND p.leader_id = $1))";
export const projectAccess = `(${projectManager} OR EXISTS (
  SELECT 1 FROM project_members visible WHERE visible.project_id = p.id AND visible.user_id = $1
))`;

export function canManage(user: User, project: ProjectOwner) {
  return user.role === 'administrator' || (user.role === 'leader' && user.id === project.leaderId);
}

export function requireManager(user: User, project: ProjectOwner) {
  if (!canManage(user, project)) throw new ForbiddenException('Tu cuenta no puede administrar este proyecto.');
}

export async function lockProjects(client: PoolClient, projectIds: string[]) {
  const { rows } = await client.query<ProjectOwner>(`
    SELECT id, leader_id AS "leaderId" FROM projects WHERE id = ANY($1::text[]) ORDER BY id FOR UPDATE
  `, [projectIds]);
  const projects = new Map(rows.map((project) => [project.id, project]));
  if (projectIds.some((id) => !projects.has(id))) throw new NotFoundException('El proyecto no existe.');
  return projects;
}
