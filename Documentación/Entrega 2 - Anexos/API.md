# API REST de CoMeta

La API utiliza JSON bajo `/api`. Los identificadores se devuelven como cadenas, las fechas de tareas como `AAAA-MM-DD` y las fechas del historial como marcas de tiempo UTC. NestJS organiza los controladores y la autorización. PostgreSQL garantiza las relaciones y la persistencia.

## Modelo relacional

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : inicia
    USERS ||--o{ PROJECTS : lidera
    USERS ||--o{ PROJECT_MEMBERS : integra
    PROJECTS ||--|{ PROJECT_MEMBERS : contiene
    PROJECTS ||--o{ TASKS : agrupa
    PROJECT_MEMBERS |o--o{ TASKS : recibe
    TASKS ||--o{ TASK_HISTORY : registra
    USERS ||--o{ TASK_HISTORY : realiza
```

`project_members` usa la clave compuesta `(project_id, user_id)`. La asignación opcional de `tasks` usa esa misma pareja como clave foránea. Los estados viven en restricciones del esquema. Una actualización de estado y su entrada de historial se guardan en la misma transacción.

## Rutas

| Método | Ruta | Respuesta correcta | Permiso |
| --- | --- | --- | --- |
| `GET` | `/auth/session` | `200` objeto `{ user }`, con `null` si no hay sesión | Público |
| `POST` | `/auth/login` | `200` usuario y cookie de sesión | Público |
| `POST` | `/auth/register` | `201` cuenta con rol de integrante y cookie de sesión | Público |
| `POST` | `/auth/logout` | `204` sesión cerrada | Público e idempotente |
| `GET` | `/users` | `200` lista de cuentas con correo y rol | Administración |
| `PATCH` | `/users/:id/role` | `200` cuenta con el rol actualizado | Administración |
| `GET` | `/workspace` | `200` usuario actual, directorio, proyectos y tareas visibles | Sesión |
| `GET` | `/projects` | `200` lista de proyectos visibles | Sesión |
| `POST` | `/projects` | `201` proyecto creado | Administración |
| `GET` | `/projects/:id` | `200` proyecto con integrantes y avance | Acceso al proyecto |
| `PUT` | `/projects/:id` | `200` proyecto actualizado | Administración o líder del proyecto |
| `DELETE` | `/projects/:id` | `204` proyecto eliminado junto con su equipo, tareas e historial | Administración o líder del proyecto |
| `GET` | `/projects/:id/members` | `200` integrantes | Acceso al proyecto |
| `POST` | `/projects/:id/members` | `201` integrante agregado | Administración o líder del proyecto |
| `PUT` | `/projects/:id/members/:userId` | `200` integrante sustituido | Administración o líder del proyecto |
| `DELETE` | `/projects/:id/members/:userId` | `204` integrante retirado | Administración o líder del proyecto |
| `GET` | `/tasks` | `200` tareas visibles y filtradas | Sesión |
| `POST` | `/tasks` | `201` tarea creada | Administración o líder del proyecto |
| `GET` | `/tasks/:id` | `200` tarea | Administración, líder del proyecto o responsable |
| `PUT` | `/tasks/:id` | `200` tarea actualizada | Administración o líder de los proyectos implicados |
| `PATCH` | `/tasks/:id/status` | `200` tarea con su nuevo estado | Administración, líder del proyecto o responsable |
| `GET` | `/tasks/:id/history` | `200` historial de estado, del más reciente al más antiguo | Acceso a la tarea |
| `DELETE` | `/tasks/:id` | `204` tarea e historial eliminados | Administración o líder del proyecto |

### Datos de entrada

- Inicio de sesión. `{ "email": "valentina@cometa.test", "password": "valor-configurado-localmente" }`
- Registro. `{ "name": "Daniela Pérez", "email": "daniela@cometa.test", "password": "valor-elegido-en-el-formulario" }`. El nombre debe tener de 2 a 80 caracteres y la contraseña de 12 a 128. El correo se normaliza y un duplicado devuelve `409`.
- Rol. `{ "role": "leader" }` para habilitar la designación como líder o `{ "role": "member" }` para volver a integrante. Reasigna antes los proyectos que la persona lidera. El permiso para administrar un proyecto requiere figurar como su líder.
- Proyecto. `{ "name": "Portal", "description": "Trámites", "status": "active", "leaderId": "mateo", "memberIds": ["laura"] }`. Estados `active`, `paused`, `done`. Solo administración puede cambiar al líder de un proyecto existente.
- Alta o sustitución de integrante. `{ "userId": "laura" }`. El proyecto debe conservar al menos un integrante. Antes de retirar a un responsable hay que reasignar sus tareas.
- Tarea. `{ "projectId": "portal", "title": "Probar el inicio", "description": "", "assigneeId": "laura", "status": "pending", "priority": "medium", "dueDate": "2030-01-15" }`. `assigneeId` puede ser `null`. Prioridades `low`, `medium`, `high`. El servidor fija la fecha de creación en el calendario de Bogotá y exige que la fecha límite sea igual o posterior.
- Cambio de estado. `{ "status": "done" }`. Se puede pasar de `pending` o `progress` a cualquiera de los otros estados. Una tarea `done` se reabre como `progress`. Repetir el estado actual no genera una entrada.

### Consultas de tareas

Combina `projectId`, `assigneeId` (o `unassigned`), `status` (`pending`, `progress`, `done` u `open`), `priority`, `due` (`overdue`, `soon` o `date`), `date` (fecha exacta) y `q` (parte del título). `overdue` excluye tareas completadas y `soon` abarca desde hoy hasta siete días después, inclusive.

Ejemplo. `GET /api/tasks?projectId=portal&assigneeId=laura&status=open&due=overdue`

### Sesión y errores

Tras iniciar sesión, envía la cookie `cometa_session` en las solicitudes protegidas. La cookie dura ocho horas y se invalida al cerrar sesión. El servidor devuelve `400` para datos inválidos, `401` para credenciales o sesión inválidas, `403` para permisos insuficientes, `404` para recursos inexistentes y `409` cuando un cambio entra en conflicto con el estado actual. El cuerpo de error contiene `statusCode` y `message`, y puede incluir `fields` con mensajes por campo.
