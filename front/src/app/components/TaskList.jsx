import { useSearchParams } from 'react-router';
import { PRIORITIES, TASK_STATUSES } from '../model/options.js';
import { useApi } from '../services/useApi.js';
import TaskTable from './TaskTable.jsx';
import { EmptyState, Icon, Options, Select } from './UI.jsx';

export default function TaskList({
  revision,
  projects,
  users,
  currentUser,
  showProject,
  showProjectFilter = false,
  fixedProjectId,
  onEdit,
  onStatusChange,
  onHistory,
  onSessionExpired,
  busy,
}) {
  const [filters, setFilters] = useSearchParams();
  const query = filters.get('q') || '';
  const projectId = showProjectFilter ? filters.get('proyecto') || '' : '';
  const status = filters.get('estado') || '';
  const priority = filters.get('prioridad') || '';
  const assignee = filters.get('responsable') || '';
  const due = filters.get('vencimiento') || '';
  const date = filters.get('fecha') || '';
  const hasFilters = Boolean(query || projectId || status || priority || assignee || due);
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries({
    q: query.trim(), projectId: fixedProjectId || projectId, status, priority, assigneeId: assignee,
    due: due === 'date' && !date ? '' : due, date: due === 'date' ? date : '',
  })) {
    if (value) search.set(key, value);
  }
  const { data: filteredTasks, error, retry } = useApi('/tasks?' + search, revision, onSessionExpired);

  function updateFilter(key, value) {
    const next = new URLSearchParams(filters);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key === 'vencimiento' && value !== 'date') next.delete('fecha');
    setFilters(next, { replace: true });
  }

  return (
    <section className="panel task-list" aria-label="Listado de tareas">
      <div className="filters">
        <label className="search-field">
          <Icon name="magnifying-glass" />
          <span className="visually-hidden">Buscar tarea</span>
          <input
            type="search"
            name="q"
            maxLength={80}
            placeholder="Buscar tarea…"
            value={query}
            onChange={(event) => updateFilter('q', event.target.value)}
          />
        </label>
        {showProjectFilter && (
          <Select
            name="proyecto"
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
          name="estado"
          aria-label="Filtrar por estado"
          value={status}
          onChange={(event) => updateFilter('estado', event.target.value)}
        >
          <option value="">Estado</option>
          <option value="open">Sin completar</option>
          <Options values={TASK_STATUSES} />
        </Select>
        <Select
          name="prioridad"
          aria-label="Filtrar por prioridad"
          value={priority}
          onChange={(event) => updateFilter('prioridad', event.target.value)}
        >
          <option value="">Prioridad</option>
          <Options values={PRIORITIES} />
        </Select>
        <Select
          name="responsable"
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
          name="vencimiento"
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
            name="fecha"
            aria-label="Fecha límite exacta"
            value={date}
            onChange={(event) => updateFilter('fecha', event.target.value)}
          />
        )}
      </div>
      <div className="filter-summary">
        <span role="status">
          {filteredTasks
            ? filteredTasks.length + (filteredTasks.length === 1 ? ' tarea' : ' tareas')
            : !error && 'Cargando tareas…'}
        </span>
        {hasFilters && (
          <button type="button" className="text-link" onClick={() => setFilters({}, { replace: true })}>
            Limpiar filtros
          </button>
        )}
      </div>
      {error ? (
        <EmptyState icon="warning-circle" title="No pudimos cargar las tareas" action={
          <button className="button button-secondary" onClick={retry}>Reintentar</button>
        }>
          {error.message}
        </EmptyState>
      ) : filteredTasks?.length ? (
        <TaskTable
          tasks={filteredTasks}
          projects={projects}
          users={users}
          currentUser={currentUser}
          showProject={showProject}
          onEdit={onEdit}
          onStatusChange={onStatusChange}
          onHistory={onHistory}
          busy={busy}
        />
      ) : filteredTasks && (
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
