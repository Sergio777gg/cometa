import TaskList from '../components/TaskList.jsx';
import { Icon } from '../components/UI.jsx';

export default function Tasks({ workspace, onNewTask, onEditTask, onTaskStatus }) {
  const { projects, tasks, users } = workspace;

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Tareas</h1>
          <p>
            {onNewTask
              ? 'Consulta las fechas de entrega y actualiza el estado de tus tareas.'
              : 'Consulta las fechas de entrega y el estado de tus tareas.'}
          </p>
        </div>
        {onNewTask && (
          <button className="button button-primary" onClick={() => onNewTask()}>
            <Icon name="plus" />
            Nueva tarea
          </button>
        )}
      </div>
      <TaskList
        tasks={tasks}
        projects={projects}
        users={users}
        onEdit={onEditTask}
        onStatusChange={onTaskStatus}
      />
    </>
  );
}
