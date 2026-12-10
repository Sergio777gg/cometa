-- Consultas de solo lectura para la demostración de CoMeta.
-- En pgAdmin, ejecuta un bloque completo a la vez.
-- Sustituye ID_PROYECTO o ID_TAREA por el identificador de la demo.

-- consulta usuarios
SELECT id, name AS nombre, role AS rol
FROM users
ORDER BY role, name;

-- consulta proyectos
SELECT p.id, p.name AS proyecto, p.status AS estado,
       u.name AS lider
FROM projects AS p
JOIN users AS u ON u.id = p.leader_id
ORDER BY p.name, p.id;

-- consulta equipo
SELECT u.id, u.name AS persona, u.role AS rol_global,
       u.id = p.leader_id AS lider_del_proyecto
FROM projects AS p
JOIN users AS u ON u.id = p.leader_id OR u.id IN (
  SELECT pm.user_id
  FROM project_members AS pm
  WHERE pm.project_id = p.id
)
WHERE p.id = 'ID_PROYECTO'
ORDER BY lider_del_proyecto DESC, u.name;

-- consulta tareas
SELECT t.id, t.title AS tarea,
       COALESCE(u.name, 'Sin asignar') AS responsable,
       t.status AS estado, t.priority AS prioridad,
       t.created_at AS creada, t.due_date AS vencimiento
FROM tasks AS t
LEFT JOIN users AS u ON u.id = t.assignee_id
WHERE t.project_id = 'ID_PROYECTO'
ORDER BY t.due_date, t.title, t.id;

-- consulta historial
SELECT t.title AS tarea, h.previous_status AS anterior,
       h.status AS nuevo, u.name AS cambio_por,
       h.changed_at AT TIME ZONE 'America/Bogota' AS fecha_colombia
FROM task_history AS h
JOIN tasks AS t ON t.id = h.task_id
JOIN users AS u ON u.id = h.actor_id
WHERE h.task_id = 'ID_TAREA'
ORDER BY h.changed_at, h.id;

-- consulta avance
SELECT p.name AS proyecto, COUNT(t.id) AS total,
       COUNT(t.id) FILTER (WHERE t.status = 'done') AS completadas,
       COALESCE(ROUND(
         100.0 * COUNT(t.id) FILTER (WHERE t.status = 'done')
         / NULLIF(COUNT(t.id), 0)
       ), 0) AS porcentaje
FROM projects AS p
LEFT JOIN tasks AS t ON t.project_id = p.id
WHERE p.id = 'ID_PROYECTO'
GROUP BY p.id, p.name;
