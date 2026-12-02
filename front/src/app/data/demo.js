import { daysFromToday } from '../utils/dates.js';
import { ROLES } from '../model/options.js';

export const users = [
  { id: 'valentina', name: 'Valentina Rojas', role: ROLES.administrator, tone: 'violet' },
  { id: 'mateo', name: 'Mateo Ruiz', role: ROLES.leader, tone: 'blue' },
  { id: 'laura', name: 'Laura Gómez', role: ROLES.member, tone: 'rose' },
  { id: 'andres', name: 'Andrés López', role: ROLES.member, tone: 'green' },
  { id: 'sofia', name: 'Sofía Pérez', role: ROLES.member, tone: 'amber' },
];

export function createDemoWorkspace() {
  const projects = [
    {
      id: 'portal',
      name: 'Portal estudiantil',
      description: 'Un punto de acceso para trámites, horarios y recursos académicos.',
      status: 'active',
      tone: 'violet',
      leaderId: 'mateo',
      memberIds: ['valentina', 'mateo', 'laura'],
    },
    {
      id: 'jornada',
      name: 'Jornada de innovación',
      description: 'Planeación y logística de la jornada de proyectos de la facultad.',
      status: 'active',
      tone: 'green',
      leaderId: 'mateo',
      memberIds: ['valentina', 'laura', 'andres', 'sofia'],
    },
    {
      id: 'biblioteca',
      name: 'Biblioteca digital',
      description: 'Organización del catálogo y búsqueda de material de consulta.',
      status: 'active',
      tone: 'blue',
      leaderId: 'mateo',
      memberIds: ['mateo', 'andres', 'sofia'],
    },
    {
      id: 'bienvenida',
      name: 'Guía de bienvenida',
      description: 'Material de orientación para estudiantes nuevos.',
      status: 'paused',
      tone: 'amber',
      leaderId: 'mateo',
      memberIds: ['valentina', 'sofia'],
    },
  ];

  const taskExamples = [
    ['portal', 'Diseñar la pantalla de inicio', 'laura', 'progress', 'high', -2],
    ['jornada', 'Confirmar los espacios del evento', 'andres', 'pending', 'high', -1],
    ['biblioteca', 'Revisar categorías del catálogo', 'sofia', 'pending', 'medium', 0],
    ['portal', 'Validar formulario de ingreso', 'mateo', 'progress', 'medium', 2],
    ['jornada', 'Preparar la agenda de ponencias', 'laura', 'progress', 'medium', 3],
    ['biblioteca', 'Definir campos de búsqueda', 'mateo', 'pending', 'low', 4],
    ['portal', 'Revisar versión móvil', 'valentina', 'pending', 'medium', 6],
    ['jornada', 'Publicar formulario de inscripción', 'sofia', 'pending', 'low', 8],
    ['portal', 'Recopilar requisitos de estudiantes', 'valentina', 'done', 'high', -5],
    ['portal', 'Definir navegación del portal', 'mateo', 'done', 'medium', -3],
    ['jornada', 'Definir formato de la jornada', 'andres', 'done', 'medium', -4],
    ['biblioteca', 'Inventariar recursos digitales', 'andres', 'done', 'high', -2],
  ];

  const tasks = taskExamples.map(([projectId, title, assigneeId, status, priority, days], index) => ({
    id: `tarea-${index + 1}`,
    projectId,
    title,
    description: '',
    assigneeId,
    status,
    priority,
    createdAt: daysFromToday(-10),
    dueDate: daysFromToday(days),
  }));

  return { users, projects, tasks };
}
