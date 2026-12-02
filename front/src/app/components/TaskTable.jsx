import { PRIORITIES, TASK_STATUSES } from '../model/options.js';
import { canChangeTaskStatus, canManageProject } from '../model/permissions.js';
import { formatDate, isOverdue } from '../utils/dates.js';
import { Avatar, Badge, Icon, Options, Select } from './UI.jsx';

const statusTones = { pending: 'slate', progress: 'blue', done: 'green' };
const priorityTones = { high: 'rose', medium: 'amber', low: 'slate' };

export default function TaskTable({
  tasks,
  projects,
  users,
  currentUser,
  compact,
  showProject = true,
  onEdit,
  onStatusChange,
}) {
  return (
    <table className={`task-table ${compact ? 'task-table-compact' : ''}`}>
      <thead>
        <tr>
          <th scope="col">Tarea</th>
          {!compact && <th scope="col">Responsable</th>}
          <th scope="col">Estado</th>
          {!compact && <th scope="col">Prioridad</th>}
          <th scope="col">Fecha límite</th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => {
          const project = projects.find((item) => item.id === task.projectId);
          const assignee = users.find((user) => user.id === task.assigneeId);
          const overdue = isOverdue(task);

          return (
            <tr key={task.id}>
              <td className="task-name">
                {onEdit && canManageProject(currentUser, project) ? (
                  <button
                    className="text-button"
                    type="button"
                    aria-label={`Editar tarea ${task.title}`}
                    onClick={() => onEdit(task)}
                  >
                    <span>{task.title}</span>
                    <span className="task-edit-label" aria-hidden="true">
                      Editar
                    </span>
                  </button>
                ) : (
                  <strong>{task.title}</strong>
                )}
                {showProject && project && <span className="task-project">{project.name}</span>}
              </td>
              {!compact && (
                <td data-label="Responsable">
                  {assignee ? (
                    <span className="assignee">
                      <Avatar user={assignee} />
                      {assignee.name}
                    </span>
                  ) : (
                    <span className="muted">Sin asignar</span>
                  )}
                </td>
              )}
              <td data-label="Estado">
                {onStatusChange && canChangeTaskStatus(currentUser, project, task) ? (
                  <span className={`status-select tone-${statusTones[task.status]}`}>
                    <Select
                      aria-label={`Estado de ${task.title}`}
                      value={task.status}
                      onChange={(event) => onStatusChange(task, event.target.value)}
                    >
                      <Options values={TASK_STATUSES} />
                    </Select>
                  </span>
                ) : (
                  <Badge tone={statusTones[task.status]}>{TASK_STATUSES[task.status]}</Badge>
                )}
              </td>
              {!compact && (
                <td data-label="Prioridad">
                  <Badge tone={priorityTones[task.priority]}>{PRIORITIES[task.priority]}</Badge>
                </td>
              )}
              <td data-label="Fecha límite">
                <span className={`task-date ${overdue ? 'overdue' : ''}`}>
                  {overdue && (
                    <>
                      <Icon name="warning-circle" />
                      <span className="visually-hidden">Vencida: </span>
                    </>
                  )}
                  <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
