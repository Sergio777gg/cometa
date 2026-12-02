import { Link } from 'react-router';
import ProjectProgress from '../components/ProjectProgress.jsx';
import TaskTable from '../components/TaskTable.jsx';
import { EmptyState, Icon } from '../components/UI.jsx';
import { isOverdue } from '../utils/dates.js';

export default function Dashboard({ workspace, currentUser, onEditTask }) {
  const { projects, tasks, users } = workspace;
  const activeProjects = projects.filter((project) => project.status === 'active');
  const openTasks = tasks.filter((task) => task.status !== 'done');
  const upcoming = [...openTasks]
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate))
    .slice(0, 5);

  const metrics = [
    {
      label: 'Proyectos activos',
      count: activeProjects.length,
      icon: 'folder-simple',
      tone: 'violet',
      to: '/proyectos?estado=active',
    },
    {
      label: 'Tareas pendientes',
      count: openTasks.length,
      icon: 'list-checks',
      tone: 'blue',
      to: '/tareas?estado=open',
    },
    {
      label: 'Tareas vencidas',
      count: openTasks.filter(isOverdue).length,
      icon: 'warning-circle',
      tone: 'rose',
      to: '/tareas?vencimiento=overdue',
    },
    {
      label: 'Completadas',
      count: tasks.length - openTasks.length,
      icon: 'check-circle',
      tone: 'green',
      to: '/tareas?estado=done',
    },
  ];

  return (
    <>
      <section className="hero" aria-labelledby="dashboard-title">
        <div className="hero-content">
          <h1 id="dashboard-title">Resumen de trabajo</h1>
          <p>Consulta el avance de tus proyectos y mantén al día las tareas de tu equipo.</p>
          <Link className="button hero-button" to="/proyectos">
            <Icon name="folder-simple" />
            Ver proyectos
          </Link>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-outer" />
          <div className="orbit orbit-inner" />
          <div className="hero-tile hero-tile-calendar">
            <Icon name="calendar-blank" />
          </div>
          <div className="hero-tile hero-tile-tasks">
            <div>
              <i />
              <span />
            </div>
            <div>
              <i />
              <span />
            </div>
            <div>
              <i />
              <span />
            </div>
          </div>
          <div className="hero-tile hero-tile-check">
            <Icon name="check" />
          </div>
        </div>
      </section>

      <section className="metrics" aria-label="Indicadores del espacio">
        {metrics.map((metric) => (
          <Link key={metric.label} className="metric panel" to={metric.to}>
            <span className={`square-icon tone-${metric.tone}`}>
              <Icon name={metric.icon} />
            </span>
            <span>
              <strong>{metric.count}</strong>
              <span>{metric.label}</span>
            </span>
          </Link>
        ))}
      </section>

      <div className="dashboard-panels">
        <section className="panel" aria-labelledby="upcoming-title">
          <div className="panel-heading">
            <div>
              <h2 id="upcoming-title">Entregas pendientes</h2>
              <p>Ordenadas por fecha límite</p>
            </div>
            <Link className="text-link" to="/tareas?estado=open">
              Ver todas
            </Link>
          </div>
          {upcoming.length ? (
            <TaskTable
              compact
              tasks={upcoming}
              projects={projects}
              users={users}
              currentUser={currentUser}
              onEdit={onEditTask}
            />
          ) : (
            <EmptyState icon="check-circle" title="Estás al día">
              Las tareas sin completar aparecerán aquí.
            </EmptyState>
          )}
        </section>

        <section className="panel" aria-labelledby="progress-title">
          <div className="panel-heading">
            <div>
              <h2 id="progress-title">Avance de proyectos</h2>
              <p>Tareas completadas por proyecto</p>
            </div>
          </div>
          {activeProjects.length ? (
            <div className="project-mini-list">
              {activeProjects.slice(0, 3).map((project) => (
                <div className="project-mini" key={project.id}>
                  <Link to={`/proyectos/${project.id}`}>
                    <span className={`square-icon tone-${project.tone}`}>
                      <Icon name="folder-simple" />
                    </span>
                    {project.name}
                  </Link>
                  <ProjectProgress project={project} tasks={tasks} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="folder-simple" title="Sin proyectos activos" />
          )}
        </section>
      </div>
    </>
  );
}
