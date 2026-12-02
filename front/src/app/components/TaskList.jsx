import { useSearchParams } from 'react-router';
import { PRIORITIES, TASK_STATUSES } from '../model/options.js';
import { daysFromToday, isOverdue } from '../utils/dates.js';
import TaskTable from './TaskTable.jsx';
import { EmptyState, Icon, Options, Select } from './UI.jsx';

export default function TaskList({
  tasks,
  projects,
  users,
  currentUser,
  showProject,
  showProjectFilter = false,
  onEdit,
  onStatusChange,
}) {
  const [filters, setFilters] = useSearchParams();
  const query = filters.get('q') || '';
  const search = query.trim().toLocaleLowerCase('es');
  const projectId = showProjectFilter ? filters.get('proyecto') || '' : '';
  const status = filters.get('estado') || '';
  const priority = filters.get('prioridad') || '';
  const assignee = filters.get('responsable') || '';
  const due = filters.get('vencimiento') || '';
  const date = filters.get('fecha') || '';
  const today = daysFromToday();
  const nextWeek = daysFromToday(7);
  const hasFilters = Boolean(query || projectId || status || priority || assignee || due);

  function updateFilter(key, value) {
    const next = new URLSearchParams(filters);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key === 'vencimiento' && value !== 'date') next.delete('fecha');
    setFilters(next, { replace: true });
  }

  const filteredTasks = tasks
    .filter((task) => {
      if (!task.title.toLocaleLowerCase('es').includes(search)) return false;
      if (projectId && task.projectId !== projectId) return false;
      if (status === 'open' && task.status === 'done') return false;
      if (status && status !== 'open' && task.status !== status) return false;
      if (priority && task.priority !== priority) return false;
      if (assignee === 'unassigned' && task.assigneeId) return false;
      if (assignee && assignee !== 'unassigned' && task.assigneeId !== assignee) return false;
      if (due === 'overdue' && !isOverdue(task)) return false;
      if (due === 'soon' && (task.dueDate < today || task.dueDate > nextWeek)) return false;
      if (due === 'date' && date && task.dueDate !== date) return false;
      return true;
    })
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate));

  return (
    <section className="panel task-list" aria-label="Listado de tareas">
      <div className="filters">
        <label className="search-field">
          <Icon name="magnifying-glass" />
          <span className="visually-hidden">Buscar tarea</span>
          <input
            type="search"
            placeholder="Buscar tarea…"
            value={query}
            onChange={(event) => updateFilter('q', event.target.value)}
          />
        </label>
        {showProjectFilter && (
          <Select
            aria-label="Filtrar por proyecto"
            value={projectId}
            onChange={(event) => updateFilter('proyecto', event.target.value)}
          >
            <option value="">Todos los proyectos</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>
        )}
        <Select
          aria-label="Filtrar por estado"
          value={status}
          onChange={(event) => updateFilter('estado', event.target.value)}
        >
          <option value="">Estado</option>
          <option value="open">Sin completar</option>
          <Options values={TASK_STATUSES} />
        </Select>
        <Select
          aria-label="Filtrar por prioridad"
          value={priority}
          onChange={(event) => updateFilter('prioridad', event.target.value)}
        >
          <option value="">Prioridad</option>
          <Options values={PRIORITIES} />
        </Select>
        <Select
          aria-label="Filtrar por responsable"
          value={assignee}
          onChange={(event) => updateFilter('responsable', event.target.value)}
        >
          <option value="">Responsable</option>
          <option value="unassigned">Sin asignar</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filtrar por fecha límite"
          value={due}
          onChange={(event) => updateFilter('vencimiento', event.target.value)}
        >
          <option value="">Fecha límite</option>
          <option value="overdue">Vencidas</option>
          <option value="soon">Próximos 7 días</option>
          <option value="date">Elegir una fecha</option>
        </Select>
        {due === 'date' && (
          <input
            type="date"
            aria-label="Fecha límite exacta"
            value={date}
            onChange={(event) => updateFilter('fecha', event.target.value)}
          />
        )}
      </div>
      <div className="filter-summary">
        <span role="status">
          {filteredTasks.length} {filteredTasks.length === 1 ? 'tarea' : 'tareas'}
        </span>
        {hasFilters && (
          <button type="button" className="text-link" onClick={() => setFilters({}, { replace: true })}>
            Limpiar filtros
          </button>
        )}
      </div>
      {filteredTasks.length ? (
        <TaskTable
          tasks={filteredTasks}
          projects={projects}
          users={users}
          currentUser={currentUser}
          showProject={showProject}
          onEdit={onEdit}
          onStatusChange={onStatusChange}
        />
      ) : (
        <EmptyState
          icon={hasFilters ? 'magnifying-glass' : 'list-checks'}
          title={hasFilters ? 'Sin resultados' : 'Aún no hay tareas'}
        >
          {hasFilters
            ? 'Prueba con otro término de búsqueda o limpia los filtros.'
            : 'Aquí aparecerán las tareas disponibles para tu perfil.'}
        </EmptyState>
      )}
    </section>
  );
}
