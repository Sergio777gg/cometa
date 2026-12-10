import { Link, useParams } from 'react-router';
import ProjectProgress from '../components/ProjectProgress.jsx';
import TaskList from '../components/TaskList.jsx';
import { Avatar, Badge, EmptyState, Icon } from '../components/UI.jsx';
import { PROJECT_STATUSES, PROJECT_STATUS_TONES, ROLE_LABELS } from '../model/options.js';
import { canManageProject } from '../model/permissions.js';
import { useApi } from '../services/useApi.js';

function MissingProject({ projectId, onSessionExpired }) {
  const { data, error, retry } = useApi('/projects/' + encodeURIComponent(projectId), null, onSessionExpired);
  if (!data && !error) return <div className="panel loading" role="status">Consultando proyecto…</div>;
  const title = error?.status === 403 ? 'Acceso restringido'
    : error?.status === 404 ? 'Proyecto inexistente' : 'Vuelve a cargar el espacio';
  return (
    <div className="panel">
      <EmptyState icon="warning-circle" title={title} action={
        <Link className="button button-secondary" to="/proyectos">Volver a proyectos</Link>
      }>
        {error?.message}
        {error && error.status !== 403 && error.status !== 404 && (
          <button className="text-link" onClick={retry}>Reintentar</button>
        )}
        {data && <button className="text-link" onClick={() => window.location.reload()}>Recargar</button>}
      </EmptyState>
    </div>
  );
}

export default function ProjectDetail({
  workspace,
  currentUser,
  onEditProject,
  onNewTask,
  onEditTask,
  onTaskStatus,
  onHistory,
  onSessionExpired,
  busy,
}) {
  const { projectId } = useParams();
  const { projects, users, tasks } = workspace;
  const project = projects.find((item) => item.id === projectId);

  if (!project) return <MissingProject projectId={projectId} onSessionExpired={onSessionExpired} />;

  const canManage = canManageProject(currentUser, project);
  const leader = users.find((user) => user.id === project.leaderId);
  const members = users.filter((user) => project.memberIds.includes(user.id));
  const otherMembers = members.filter((user) => user.id !== project.leaderId);

  return (
    <>
      <Link className="text-link back-link" to="/proyectos">
        Todos los proyectos
      </Link>
      <div className="page-heading">
        <div className="project-title">
          <span className={`square-icon tone-${project.tone}`}>
            <Icon name="folder-simple" />
          </span>
          <div>
            <h1>{project.name}</h1>
            {project.description && <p>{project.description}</p>}
          </div>
        </div>
        {canManage && (
          <button className="button button-secondary" onClick={() => onEditProject(project)} disabled={busy}>
            <Icon name="pencil-simple" />
            Editar proyecto
          </button>
        )}
      </div>
      <div className="project-overview">
        <section className="panel overview-panel" aria-labelledby="summary-title">
          <div className="overview-heading">
            <h2 id="summary-title">Avance</h2>
            <Badge tone={PROJECT_STATUS_TONES[project.status]}>{PROJECT_STATUSES[project.status]}</Badge>
          </div>
          <ProjectProgress project={project} />
        </section>
        <section className="panel overview-panel" aria-labelledby="team-title">
          <div className="overview-heading">
            <h2 id="team-title">Equipo del proyecto</h2>
          </div>
          <ul className="team-list">
            {leader && (
              <li>
                <Avatar user={leader} />
                <div>
                  <strong>{leader.name}</strong>
                  <span>Líder del proyecto</span>
                </div>
              </li>
            )}
            {otherMembers.map((user) => (
              <li key={user.id}>
                <Avatar user={user} />
                <div>
                  <strong>{user.name}</strong>
                  <span>{ROLE_LABELS[user.role]}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="section-heading">
        <h2>Tareas del proyecto</h2>
        {canManage && (
          <button className="button button-primary" onClick={() => onNewTask(projectId)} disabled={busy}>
            <Icon name="plus" />
            Nueva tarea
          </button>
        )}
      </div>
      <TaskList
        revision={tasks}
        fixedProjectId={projectId}
        projects={projects}
        users={members}
        currentUser={currentUser}
        showProject={false}
        onEdit={canManage ? onEditTask : undefined}
        onStatusChange={onTaskStatus}
        onHistory={onHistory}
        onSessionExpired={onSessionExpired}
        busy={busy}
      />
    </>
  );
}
