import { Link } from 'react-router';
import ProjectProgress from '../components/ProjectProgress.jsx';
import PublicLayout from '../components/PublicLayout.jsx';
import { Badge, Icon } from '../components/UI.jsx';
import { TASK_STATUSES } from '../model/options.js';

const features = [
  {
    icon: 'folders', tone: 'blue', title: 'Proyectos y equipos',
    description: 'Reúne a líderes e integrantes y consulta quién participa en cada proyecto.',
  },
  {
    icon: 'list-checks', tone: 'violet', title: 'Tareas y entregas',
    description: 'Encuentra tus pendientes por estado, prioridad o fecha de entrega.',
  },
  {
    icon: 'chart-bar', tone: 'green', title: 'Avance e historial',
    description: 'Consulta qué se completó, qué está vencido y quién actualizó cada tarea.',
  },
];

const previewProject = { name: 'Portal estudiantil', tone: 'blue', completedTasks: 2, totalTasks: 5 };
const previewTasks = [
  { title: 'Recopilar requisitos', status: 'done', tone: 'green', icon: 'check-circle' },
  { title: 'Diseñar la pantalla de inicio', status: 'progress', tone: 'blue', icon: 'circle-half-tilt' },
  { title: 'Revisar la versión móvil', status: 'pending', tone: 'slate', icon: 'circle' },
];

function WorkspacePreview() {
  return (
    <div className="home-preview">
      <figure className="panel preview-frame">
        <figcaption className="preview-bar">
          <span className="preview-brand"><Icon name="shooting-star" /> CoMeta</span>
          <span>Vista previa del espacio de trabajo</span>
        </figcaption>
        <div className="preview-layout">
          <div className="preview-rail" aria-hidden="true">
            <Icon name="squares-four" />
            <Icon name="folder-simple" className="preview-selected" />
            <Icon name="list-checks" />
          </div>
          <div className="preview-content">
            <div className="preview-project">
              <span className="square-icon tone-blue"><Icon name="folder-simple" /></span>
              <div>
                <p>Proyecto</p>
                <strong>{previewProject.name}</strong>
              </div>
            </div>
            <div className="preview-progress">
              <h2>Avance del proyecto</h2>
              <ProjectProgress project={previewProject} />
            </div>
            <h2 className="preview-task-title">Tareas del proyecto</h2>
            <ul className="preview-tasks">
              {previewTasks.map(({ title, status, tone, icon }) => (
                <li key={status}>
                  <span className="preview-task-name"><Icon name={icon} className={'tone-' + tone} /> {title}</span>
                  <Badge tone={tone}>{TASK_STATUSES[status]}</Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </figure>
    </div>
  );
}

export default function Home() {
  const header = (
    <>
      <nav className="home-nav" aria-label="Navegación del inicio">
        <a href="#funciones">Funciones</a>
        <a href="#como-empezar">Cómo empezar</a>
      </nav>
      <Link className="button button-secondary home-signin" to="/iniciar-sesion">
        <Icon name="sign-in" /> Iniciar sesión
      </Link>
    </>
  );

  return (
    <PublicLayout className="home-page" headerContent={header}>
      <section className="home-intro" aria-labelledby="home-title">
        <div className="home-copy">
          <h1 id="home-title">Gestiona proyectos <span>en equipo</span></h1>
          <p>Organiza las tareas, define responsables y revisa el avance de cada entrega desde un mismo espacio.</p>
          <div className="home-actions">
            <Link className="button button-primary" to="/registro">Crear cuenta <Icon name="arrow-right" /></Link>
            <a className="home-jump" href="#funciones">Explorar funciones <Icon name="arrow-down" /></a>
          </div>
        </div>
        <WorkspacePreview />
      </section>

      <section id="funciones" className="home-features" aria-labelledby="features-title">
        <h2 id="features-title">Qué puedes hacer en CoMeta</h2>
        <ul className="home-feature-grid">
          {features.map(({ icon, tone, title, description }) => (
            <li className="panel home-feature" key={title}>
              <span className={'square-icon tone-' + tone}><Icon name={icon} /></span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="como-empezar" className="home-start" aria-labelledby="start-title">
        <h2 id="start-title">Cómo empezar</h2>
        <ol>
          <li><strong>Regístrate como integrante.</strong> Usa tu nombre, correo y contraseña.</li>
          <li><strong>Únete a un proyecto.</strong> Pide a tu líder que te agregue al equipo.</li>
          <li><strong>Actualiza tus tareas.</strong> Revisa tus fechas de entrega y marca lo que completes.</li>
        </ol>
        <Link className="button button-secondary" to="/registro">Crear cuenta <Icon name="arrow-right" /></Link>
      </section>
    </PublicLayout>
  );
}
