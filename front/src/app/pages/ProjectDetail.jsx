import { Link, useParams } from 'react-router';
import ProjectProgress from '../components/ProjectProgress.jsx';
import TaskList from '../components/TaskList.jsx';
import { Avatar, Badge, EmptyState, Icon } from '../components/UI.jsx';
import { PROJECT_STATUSES, PROJECT_STATUS_TONES } from '../model/options.js';
import { canManageProject, canViewProject } from '../model/permissions.js';

export default function ProjectDetail({
  workspace,
  currentUser,
  visibleTasks,
  onEditProject,
  onNewTask,
  onEditTask,
  onTaskStatus,
}) {
  const { projectId } = useParams();
  const { projects, users } = workspace;
  const project = projects.find((item) => item.id === projectId);

  if (!project || !canViewProject(currentUser, project)) {
    return (
      <div className="panel">
        <EmptyState
          icon="warning-circle"
          title={project ? 'Acceso restringido' : 'Proyecto inexistente'}
          action={
            <Link className="button button-secondary" to="/proyectos">
              Volver a proyectos
            </Link>
          }
        >
          {project
            ? 'Este proyecto no está disponible para tu perfil de demostración.'
            : 'El proyecto solicitado no está disponible.'}
        </EmptyState>
      </div>
    );
  }

  const canManage = canManageProject(currentUser, project);
  const leader = users.find((user) => user.id === project.leaderId);
  const members = users.filter((user) => project.memberIds.includes(user.id));
  const otherMembers = members.filter((user) => user.id !== project.leaderId);
  const projectTasks = visibleTasks.filter((task) => task.projectId === project.id);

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
          <button className="button button-secondary" onClick={() => onEditProject(project)}>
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
          <ProjectProgress project={project} tasks={projectTasks} />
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
                  <span>{user.role}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="section-heading">
        <h2>Tareas del proyecto</h2>
        {canManage && (
          <button className="button button-primary" onClick={() => onNewTask(projectId)}>
            <Icon name="plus" />
            Nueva tarea
          </button>
        )}
      </div>
      <TaskList
        tasks={projectTasks}
        projects={projects}
        users={members}
        currentUser={currentUser}
        showProject={false}
        onEdit={canManage ? onEditTask : undefined}
        onStatusChange={onTaskStatus}
      />
    </>
  );
}
