export default function ProjectProgress({ project }) {
  const { totalTasks, completedTasks } = project;
  const percent = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className={`project-progress tone-${project.tone}`}>
      <div>
        <span>
          {completedTasks} de {totalTasks} tareas
        </span>
        <strong>{percent}%</strong>
      </div>
      <progress value={percent} max="100" aria-label={`Avance de ${project.name}`} />
    </div>
  );
}
