import { Link, useSearchParams } from 'react-router';
import ProjectProgress from '../components/ProjectProgress.jsx';
import { Avatar, Badge, EmptyState, Icon, Options, Select } from '../components/UI.jsx';
import { PROJECT_STATUSES, PROJECT_STATUS_TONES } from '../model/options.js';

export default function Projects({ workspace }) {
  const { projects, users } = workspace;
  const [filters, setFilters] = useSearchParams();
  const status = filters.get('estado') || '';
  const displayedProjects = status ? projects.filter((project) => project.status === status) : projects;

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Proyectos</h1>
          <p>Consulta los equipos y el avance de cada proyecto.</p>
        </div>
        <Select
          name="estado"
          aria-label="Filtrar proyectos por estado"
          value={status}
          onChange={(event) => setFilters(event.target.value ? { estado: event.target.value } : {})}
        >
          <option value="">Todos los estados</option>
          <Options values={PROJECT_STATUSES} />
        </Select>
      </div>
      {displayedProjects.length ? (
        <div className="project-grid">
          {displayedProjects.map((project) => (
            <article className="project-card panel" key={project.id}>
              <div className="project-card-top">
                <span className={`square-icon tone-${project.tone}`}>
                  <Icon name="folder-simple" />
                </span>
                <Badge tone={PROJECT_STATUS_TONES[project.status]}>{PROJECT_STATUSES[project.status]}</Badge>
              </div>
              <h2>
                <Link to={`/proyectos/${project.id}`}>{project.name}</Link>
              </h2>
              {project.description && <p>{project.description}</p>}
              <p>
                <strong>Líder</strong> {users.find((user) => user.id === project.leaderId)?.name}
              </p>
              <ProjectProgress project={project} />
              <div className="project-card-footer">
                <div className="avatar-stack" aria-label={`${project.memberIds.length} integrantes`}>
                  {users
                    .filter((user) => project.memberIds.includes(user.id))
                    .map((user) => (
                      <Avatar key={user.id} user={user} />
                    ))}
                </div>
                <Link className="text-link" to={`/proyectos/${project.id}`}>
                  Ver proyecto<span className="visually-hidden"> {project.name}</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel">
          <EmptyState icon="folder-simple" title="Sin proyectos para mostrar">
            Cambia el filtro de estado para ver otros proyectos disponibles.
          </EmptyState>
        </div>
      )}
    </>
  );
}
