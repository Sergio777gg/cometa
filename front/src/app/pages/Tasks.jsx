import TaskList from '../components/TaskList.jsx';
import { Icon } from '../components/UI.jsx';
import { ROLES } from '../model/options.js';

export default function Tasks({ workspace, currentUser, onNewTask, onEditTask, onTaskStatus }) {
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
        currentUser={currentUser}
        showProjectFilter={currentUser.role === ROLES.administrator || projects.length > 1}
        onEdit={onEditTask}
        onStatusChange={onTaskStatus}
      />
    </>
  );
}
