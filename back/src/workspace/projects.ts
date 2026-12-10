import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import type { User } from '../auth/auth';
import { Database, SqlConnection } from '../database/database';
import { lockProjects, projectAccess, requireManager } from './access';
import { fieldError } from '../validation';
import { ProjectInput } from './inputs';

interface Project extends ProjectInput {
  id: string;
  tone: string;
  completedTasks: number;
  totalTasks: number;
}

const projectFields = `p.id, p.name, p.description, p.status, p.tone, p.leader_id AS "leaderId",
  ARRAY(SELECT user_id FROM project_members WHERE project_id = p.id ORDER BY user_id) AS "memberIds",
  (SELECT count(*)::int FROM tasks WHERE project_id = p.id AND status = 'done') AS "completedTasks",
  (SELECT count(*)::int FROM tasks WHERE project_id = p.id) AS "totalTasks"`;

@Injectable()
export class ProjectsService {
  constructor(private readonly db: Database) {}

  async list(user: User, client: SqlConnection = this.db) {
    const { rows } = await client.query<Project>(`
      SELECT ${projectFields} FROM projects p WHERE ${projectAccess} ORDER BY p.name, p.id
    `, [user.id, user.role]);
    return rows;
  }

  async get(user: User, id: string, client: SqlConnection = this.db): Promise<Project> {
    const { rows: [result] } = await client.query<Project & { visible: boolean }>(`
      SELECT ${projectFields}, ${projectAccess} AS visible FROM projects p WHERE p.id = $3
    `, [user.id, user.role, id]);
    if (!result) throw new NotFoundException('El proyecto no existe.');
    const { visible, ...project } = result;
    if (!visible) throw new ForbiddenException('Tu cuenta no tiene acceso a este proyecto.');
    return project;
  }

  async create(user: User, input: ProjectInput) {
    if (user.role !== 'administrator') throw new ForbiddenException('Solo administración puede crear proyectos.');
    const id = randomUUID();
    const tones = ['violet', 'green', 'blue', 'amber'];
    return this.db.transaction(async (client) => {
      await this.validateLeader(client, input.leaderId);
      await client.query(`
        INSERT INTO projects (id, name, description, status, leader_id, tone) VALUES ($1, $2, $3, $4, $5, $6)
      `, [id, input.name, input.description, input.status, input.leaderId, tones[parseInt(id[0], 16) % tones.length]]);
      await this.replaceMembers(client, id, input.memberIds);
      return this.get(user, id, client);
    });
  }

  async update(user: User, id: string, input: ProjectInput) {
    return this.db.transaction(async (client) => {
      const project = (await lockProjects(client, [id])).get(id)!;
      requireManager(user, project);
      if (input.leaderId !== project.leaderId && user.role !== 'administrator') {
        throw new ForbiddenException('Solo administración puede cambiar al líder del proyecto.');
      }
      await this.validateLeader(client, input.leaderId);
      await this.replaceMembers(client, id, input.memberIds);
      await client.query(`
        UPDATE projects SET name = $2, description = $3, status = $4, leader_id = $5 WHERE id = $1
      `, [id, input.name, input.description, input.status, input.leaderId]);
      return this.get(user, id, client);
    });
  }

  async remove(user: User, id: string) {
    await this.db.transaction(async (client) => {
      const project = (await lockProjects(client, [id])).get(id)!;
      requireManager(user, project);
      await client.query('DELETE FROM projects WHERE id = $1', [id]);
    });
  }

  async members(user: User, id: string) {
    const project = await this.get(user, id);
    const { rows } = await this.db.query<User>(`
      SELECT id, name, role, tone FROM users WHERE id = ANY($1::text[]) ORDER BY name, id
    `, [project.memberIds]);
    return rows;
  }

  async changeMember(user: User, id: string, currentId: string | null, nextId: string | null) {
    return this.db.transaction(async (client) => {
      const owner = (await lockProjects(client, [id])).get(id)!;
      requireManager(user, owner);
      const project = await this.get(user, id, client);
      if (currentId && !project.memberIds.includes(currentId)) throw new NotFoundException('El integrante no pertenece al proyecto.');
      if (nextId && nextId !== currentId && project.memberIds.includes(nextId)) {
        throw new ConflictException('Esa persona ya pertenece al proyecto.');
      }
      const members = project.memberIds.filter((memberId) => memberId !== currentId);
      if (nextId) members.push(nextId);
      await this.replaceMembers(client, id, members);
      if (!nextId) return;
      const { rows: [member] } = await client.query<User>('SELECT id, name, role, tone FROM users WHERE id = $1', [nextId]);
      return member;
    });
  }

  private async validateLeader(client: PoolClient, id: string) {
    const result = await client.query("SELECT id FROM users WHERE id = $1 AND role = 'leader' FOR SHARE", [id]);
    if (!result.rowCount) fieldError(400, 'leaderId', 'Selecciona un líder de proyecto válido.');
  }

  private async replaceMembers(client: PoolClient, id: string, memberIds: string[]) {
    if (memberIds.length === 0) fieldError(409, 'memberIds', 'El proyecto debe conservar al menos un integrante.');
    if (memberIds.length > 200) fieldError(400, 'memberIds', 'El proyecto admite hasta 200 integrantes.');
    const users = await client.query('SELECT id FROM users WHERE id = ANY($1::text[])', [memberIds]);
    if (users.rowCount !== memberIds.length) fieldError(400, 'memberIds', 'Uno o más integrantes no existen.');
    const { rows: [assigned] } = await client.query<{ title: string }>(`
      SELECT title FROM tasks WHERE project_id = $1 AND NOT (assignee_id = ANY($2::text[])) ORDER BY id LIMIT 1
    `, [id, memberIds]);
    if (assigned) fieldError(409, 'memberIds', `Reasigna primero la tarea «${assigned.title}» para retirar a su responsable.`);
    await client.query('DELETE FROM project_members WHERE project_id = $1 AND NOT (user_id = ANY($2::text[]))', [id, memberIds]);
    await client.query(`
      INSERT INTO project_members (project_id, user_id) SELECT $1, unnest($2::text[]) ON CONFLICT DO NOTHING
    `, [id, memberIds]);
  }
}
