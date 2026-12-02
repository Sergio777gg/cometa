export default function ProjectProgress({ project, tasks }) {
  const projectTasks = tasks.filter((task) => task.projectId === project.id);
  const completed = projectTasks.filter((task) => task.status === 'done').length;
  const percent = projectTasks.length ? Math.round((completed / projectTasks.length) * 100) : 0;

  return (
    <div className={`project-progress tone-${project.tone}`}>
      <div>
        <span>
          {completed} de {projectTasks.length} tareas
        </span>
        <strong>{percent}%</strong>
      </div>
      <progress value={percent} max="100" aria-label={`Avance de ${project.name}`} />
    </div>
  );
}
