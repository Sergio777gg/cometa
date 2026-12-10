INSERT INTO projects (id, name, description, status, tone, leader_id) VALUES
  ('portal', 'Portal estudiantil', 'Un punto de acceso para trámites, horarios y recursos académicos.', 'active', 'violet', 'mateo'),
  ('jornada', 'Jornada de innovación', 'Planeación y logística de la jornada de proyectos de la facultad.', 'active', 'green', 'mateo'),
  ('biblioteca', 'Biblioteca digital', 'Organización del catálogo y búsqueda de material de consulta.', 'active', 'blue', 'mateo'),
  ('bienvenida', 'Guía de bienvenida', 'Material de orientación para estudiantes nuevos.', 'paused', 'amber', 'mateo');

INSERT INTO project_members (project_id, user_id) VALUES
  ('portal', 'valentina'), ('portal', 'mateo'), ('portal', 'laura'),
  ('jornada', 'valentina'), ('jornada', 'laura'), ('jornada', 'andres'), ('jornada', 'sofia'),
  ('biblioteca', 'mateo'), ('biblioteca', 'andres'), ('biblioteca', 'sofia'),
  ('bienvenida', 'valentina'), ('bienvenida', 'sofia');

INSERT INTO tasks (id, project_id, title, assignee_id, status, priority, created_at, due_date)
SELECT id, project, title, assignee, status, priority,
  (now() AT TIME ZONE 'America/Bogota')::date - 10,
  (now() AT TIME ZONE 'America/Bogota')::date + days
FROM (VALUES
  ('tarea-1', 'portal', 'Diseñar la pantalla de inicio', 'laura', 'progress', 'high', -2),
  ('tarea-2', 'jornada', 'Confirmar los espacios del evento', 'andres', 'pending', 'high', -1),
  ('tarea-3', 'biblioteca', 'Revisar categorías del catálogo', 'sofia', 'pending', 'medium', 0),
  ('tarea-4', 'portal', 'Validar formulario de ingreso', 'mateo', 'progress', 'medium', 2),
  ('tarea-5', 'jornada', 'Preparar la agenda de ponencias', 'laura', 'progress', 'medium', 3),
  ('tarea-6', 'biblioteca', 'Definir campos de búsqueda', 'mateo', 'pending', 'low', 4),
  ('tarea-7', 'portal', 'Revisar versión móvil', 'valentina', 'pending', 'medium', 6),
  ('tarea-8', 'jornada', 'Publicar formulario de inscripción', 'sofia', 'pending', 'low', 8),
  ('tarea-9', 'portal', 'Recopilar requisitos de estudiantes', 'valentina', 'done', 'high', -5),
  ('tarea-10', 'portal', 'Definir navegación del portal', 'mateo', 'done', 'medium', -3),
  ('tarea-11', 'jornada', 'Definir formato de la jornada', 'andres', 'done', 'medium', -4),
  ('tarea-12', 'biblioteca', 'Inventariar recursos digitales', 'andres', 'done', 'high', -2)
) AS example(id, project, title, assignee, status, priority, days);
