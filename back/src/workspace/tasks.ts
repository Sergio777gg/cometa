import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import type { User } from '../auth/auth';
import { Database, SqlConnection } from '../database/database';
import { canManage, lockProjects, projectManager, requireManager } from './access';
import { fieldError } from '../validation';
import { TaskFilters, TaskInput, TaskStatus } from './inputs';

interface Task extends TaskInput {
  id: string;
  createdAt: string;
}

const taskFields = `t.id, t.project_id AS "projectId", t.title, t.description, t.assignee_id AS "assigneeId",
  t.status, t.priority, to_char(t.due_date, 'YYYY-MM-DD') AS "dueDate",
  to_char(t.created_at, 'YYYY-MM-DD') AS "createdAt"`;
const today = "(now() AT TIME ZONE 'America/Bogota')::date";
const taskAccess = `(${projectManager} OR COALESCE(t.assignee_id = $1, false))`;

@Injectable()
export class TasksService {
  constructor(private readonly db: Database) {}

  async list(user: User, filters: TaskFilters, client: SqlConnection = this.db) {
    const clauses = [taskAccess];
    const values: unknown[] = [user.id, user.role];
    function parameter(value: string) {
      values.push(value);
      return `$${values.length}`;
    }
    if (filters.projectId) clauses.push(`t.project_id = ${parameter(filters.projectId)}`);
    if (filters.assigneeId === 'unassigned') clauses.push('t.assignee_id IS NULL');
    else if (filters.assigneeId) clauses.push(`t.assignee_id = ${parameter(filters.assigneeId)}`);
    if (filters.status === 'open') clauses.push("t.status <> 'done'");
    else if (filters.status) clauses.push(`t.status = ${parameter(filters.status)}`);
    if (filters.priority) clauses.push(`t.priority = ${parameter(filters.priority)}`);
    if (filters.due === 'overdue') clauses.push(`t.status <> 'done' AND t.due_date < ${today}`);
    if (filters.due === 'soon') clauses.push(`t.due_date BETWEEN ${today} AND ${today} + 7`);
    if (filters.date) clauses.push(`t.due_date = ${parameter(filters.date)}::date`);
    if (filters.q) clauses.push(`strpos(lower(t.title), lower(${parameter(filters.q)})) > 0`);

    const { rows } = await client.query<Task>(`
      SELECT ${taskFields} FROM tasks t JOIN projects p ON p.id = t.project_id
      WHERE ${clauses.join(' AND ')} ORDER BY t.due_date, t.title, t.id
    `, values);
    return rows;
  }

  async get(user: User, id: string, client: SqlConnection = this.db): Promise<Task> {
    const { rows: [result] } = await client.query<Task & { visible: boolean }>(`
      SELECT ${taskFields}, ${taskAccess} AS visible FROM tasks t JOIN projects p ON p.id = t.project_id WHERE t.id = $3
    `, [user.id, user.role, id]);
    if (!result) throw new NotFoundException('La tarea no existe.');
    const { visible, ...task } = result;
    if (!visible) throw new ForbiddenException('Tu cuenta no tiene acceso a esta tarea.');
    return task;
  }

  async create(user: User, input: TaskInput) {
    return this.db.transaction(async (client) => {
      const project = (await lockProjects(client, [input.projectId])).get(input.projectId)!;
      requireManager(user, project);
      const { rows: [{ date }] } = await client.query<{ date: string }>(`SELECT to_char(${today}, 'YYYY-MM-DD') AS date`);
      await this.validateAssignment(client, input, date);
      const id = randomUUID();
      await client.query(`
        INSERT INTO tasks (id, project_id, title, description, assignee_id, status, priority, due_date)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [id, input.projectId, input.title, input.description, input.assigneeId, input.status, input.priority, input.dueDate]);
      await this.recordStatus(client, user.id, id, null, input.status);
      return this.get(user, id, client);
    });
  }

  async update(user: User, id: string, input: TaskInput) {
    return this.db.transaction(async (client) => {
      const { task, projects } = await this.lockTask(user, client, id, input.projectId);
      requireManager(user, projects.get(task.projectId)!);
      requireManager(user, projects.get(input.projectId)!);
      await this.validateAssignment(client, input, task.createdAt);
      await this.recordStatus(client, user.id, id, task.status, input.status);
      await client.query(`
        UPDATE tasks SET project_id = $2, title = $3, description = $4,
          assignee_id = $5, status = $6, priority = $7, due_date = $8 WHERE id = $1
      `, [id, input.projectId, input.title, input.description, input.assigneeId, input.status, input.priority, input.dueDate]);
      return this.get(user, id, client);
    });
  }

  async updateStatus(user: User, id: string, status: TaskStatus) {
    return this.db.transaction(async (client) => {
      const { task, projects } = await this.lockTask(user, client, id);
      if (!canManage(user, projects.get(task.projectId)!) && task.assigneeId !== user.id) {
        throw new ForbiddenException('Tu cuenta no puede cambiar el estado de esta tarea.');
      }
      if (task.status === status) return task;
      await this.recordStatus(client, user.id, id, task.status, status);
      await client.query('UPDATE tasks SET status = $2 WHERE id = $1', [id, status]);
      return { ...task, status };
    });
  }

  async history(user: User, id: string) {
    return this.db.transaction(async (client) => {
      await this.get(user, id, client);
      const { rows } = await client.query(`
        SELECT h.id::text, h.previous_status AS "previousStatus", h.status,
          h.changed_at AS "changedAt", u.name AS "actorName"
        FROM task_history h JOIN users u ON u.id = h.actor_id WHERE h.task_id = $1 ORDER BY h.id DESC
      `, [id]);
      return rows;
    }, true);
  }

  async remove(user: User, id: string) {
    await this.db.transaction(async (client) => {
      const { task, projects } = await this.lockTask(user, client, id);
      requireManager(user, projects.get(task.projectId)!);
      await client.query('DELETE FROM tasks WHERE id = $1', [id]);
    });
  }

  private async lockTask(user: User, client: PoolClient, id: string, destination?: string) {
    const first = await this.get(user, id, client);
    const projects = await lockProjects(client, destination ? [first.projectId, destination] : [first.projectId]);
    const task = await this.get(user, id, client);
    if (first.projectId !== task.projectId) throw new ConflictException('La tarea cambió de proyecto. Vuelve a cargarla.');
    return { task, projects };
  }

  private async validateAssignment(client: PoolClient, input: TaskInput, createdAt: string) {
    if (input.dueDate < createdAt) fieldError(400, 'dueDate', 'La fecha límite debe ser igual o posterior a la fecha de creación.');
    if (!input.assigneeId) return;
    const member = await client.query('SELECT 1 FROM project_members WHERE project_id = $1 AND user_id = $2',
      [input.projectId, input.assigneeId]);
    if (!member.rowCount) fieldError(400, 'assigneeId', 'Selecciona a una persona que pertenezca al proyecto.');
  }

  private async recordStatus(client: PoolClient, actorId: string, id: string, previous: TaskStatus | null, status: TaskStatus) {
    if (previous === status) return;
    if (previous === 'done' && status !== 'progress') {
      fieldError(409, 'status', 'Para reabrir una tarea completada, cambia su estado a En curso.');
    }
    await client.query('INSERT INTO task_history (task_id, actor_id, previous_status, status) VALUES ($1, $2, $3, $4)',
      [id, actorId, previous, status]);
  }
}
