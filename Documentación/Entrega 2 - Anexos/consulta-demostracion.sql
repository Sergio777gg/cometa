SELECT p.name AS proyecto,
       t.title AS tarea,
       responsable.name AS responsable,
       t.status AS estado_actual,
       h.previous_status AS anterior,
       h.status AS registrado,
       actor.name AS cambio_por
FROM tasks AS t
JOIN projects AS p ON p.id = t.project_id
LEFT JOIN users AS responsable ON responsable.id = t.assignee_id
LEFT JOIN task_history AS h ON h.task_id = t.id
LEFT JOIN users AS actor ON actor.id = h.actor_id
WHERE p.id = $1 AND t.title = $2
ORDER BY t.id, h.id;
