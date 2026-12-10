import { z } from 'zod';

export const id = z.string().regex(/^[a-z0-9_-]{1,64}$/);
const taskStatus = z.enum(['pending', 'progress', 'done'], 'Selecciona un estado válido.');
const priority = z.enum(['low', 'medium', 'high'], 'Selecciona una prioridad válida.');
const description = z.string().trim().max(300, 'La descripción admite hasta 300 caracteres.').default('');

export const projectInput = z.strictObject({
  name: z.string().trim().min(3, 'Escribe un nombre de 3 a 60 caracteres.').max(60),
  description,
  status: z.enum(['active', 'paused', 'done'], 'Selecciona un estado válido.'),
  leaderId: id,
  memberIds: z.array(id).min(1, 'Selecciona al menos un integrante.').max(200)
    .refine((members) => new Set(members).size === members.length, 'Cada integrante debe aparecer una sola vez.'),
});

export const memberInput = z.strictObject({ userId: id });

export const taskInput = z.strictObject({
  title: z.string().trim().min(3, 'Escribe un título de 3 a 80 caracteres.').max(80),
  description,
  projectId: id,
  assigneeId: id.nullable().default(null),
  status: taskStatus,
  priority,
  dueDate: z.iso.date('Selecciona una fecha límite válida.').refine((date) => !date.startsWith('0000-')),
});

export const statusInput = z.strictObject({ status: taskStatus });

export const taskFilters = z.strictObject({
  projectId: id.optional(),
  assigneeId: id.optional(),
  status: z.enum(['pending', 'progress', 'done', 'open']).optional(),
  priority: priority.optional(),
  due: z.enum(['overdue', 'soon', 'date']).optional(),
  date: taskInput.shape.dueDate.optional(),
  q: z.string().trim().max(80).optional(),
}).refine(({ due, date }) => due !== 'date' || Boolean(date), {
  path: ['date'], message: 'Indica la fecha límite que quieres consultar.',
});

export type ProjectInput = z.infer<typeof projectInput>;
export type TaskInput = z.infer<typeof taskInput>;
export type TaskFilters = z.infer<typeof taskFilters>;
export type TaskStatus = z.infer<typeof taskStatus>;
