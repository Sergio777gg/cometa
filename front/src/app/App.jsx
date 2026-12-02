import { useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router';
import Layout from './components/Layout.jsx';
import EditorDialog from './components/EditorDialog.jsx';
import { EmptyState, Icon } from './components/UI.jsx';
import { DEMO_USER_ID, TASK_STATUSES } from './model/options.js';
import { canCreateProject, canManageProject, viewWorkspace, canChangeTaskStatus } from './model/permissions.js';
import { loadWorkspace, saveWorkspace } from './services/workspace.js';
import Dashboard from './pages/Dashboard.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Tasks from './pages/Tasks.jsx';

export default function App() {
  const [workspace, setWorkspace] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState(null);
  const [profileId, setProfileId] = useState(DEMO_USER_ID);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const currentUser = workspace?.users.find((user) => user.id === profileId) ?? workspace?.users[0];
  const visibleWorkspace = currentUser && viewWorkspace(workspace, currentUser);
  const managedProjects =
    visibleWorkspace?.projects.filter((project) => canManageProject(currentUser, project)) ?? [];
  const taskActions = {
    onNewTask: managedProjects.length ? newTask : undefined,
    onEditTask: managedProjects.length ? editTask : undefined,
    onTaskStatus: updateTaskStatus,
  };
  const section = pathname.startsWith('/proyectos')
    ? 'Proyectos'
    : pathname.startsWith('/tareas')
      ? 'Tareas'
      : 'Resumen';

  useEffect(() => {
    let active = true;
    loadWorkspace()
      .then((data) => {
        if (active) setWorkspace(data);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  function saveItem(collection, item, message) {
    const items = workspace[collection];
    const exists = items.some((previous) => previous.id === item.id);
    const nextItems = exists
      ? items.map((previous) => (previous.id === item.id ? item : previous))
      : [...items, item];
    const nextWorkspace = { ...workspace, [collection]: nextItems };
    saveWorkspace(nextWorkspace);
    setWorkspace(nextWorkspace);
    setNotice({ message });
  }

  function saveEditor(values) {
    const existing = Boolean(editor.item);
    const allowed = editor.type === 'project' && !existing
      ? canCreateProject(currentUser)
      : managesProject(editor.type === 'project' ? editor.item.id : values.projectId);
    if (!allowed) throw new Error('El perfil actual no puede guardar estos cambios.');

    const item = { ...values, id: values.id || crypto.randomUUID() };

    if (editor.type === 'project') {
      const tones = ['violet', 'green', 'blue', 'amber'];
      item.tone ??= tones[workspace.projects.length % tones.length];
      saveItem('projects', item, existing ? 'Proyecto actualizado.' : 'Proyecto creado.');
      if (!existing) navigate(`/proyectos/${item.id}`);
    } else {
      saveItem(
        'tasks',
        { ...item, assigneeId: item.assigneeId || null },
        existing ? 'Tarea actualizada.' : 'Tarea creada.',
      );
    }
    setEditor(null);
  }

  function managesProject(projectId) {
    return managedProjects.some((project) => project.id === projectId);
  }

  function updateTaskStatus(task, status) {
    const project = workspace.projects.find((item) => item.id === task.projectId);
    if (!canChangeTaskStatus(currentUser, project, task)) return;
    if (!Object.hasOwn(TASK_STATUSES, status) || task.status === status) return;
    try {
      saveItem('tasks', { ...task, status }, `Estado actualizado a «${TASK_STATUSES[status]}».`);
    } catch {
      setNotice({ message: 'No se pudo actualizar el estado. Intenta de nuevo.', error: true });
    }
  }

  function editTask(item) {
    if (!managesProject(item.projectId)) return;
    setEditor({ type: 'task', item: { ...item, assigneeId: item.assigneeId || '' } });
  }

  function newTask(projectId) {
    setEditor({ type: 'task', projectId });
  }

  function changeProfile(id) {
    setProfileId(id);
    setEditor(null);
    setNotice(null);
    if (search) navigate(pathname, { replace: true });
  }

  return (
    <Layout
      currentUser={currentUser}
      users={workspace?.users}
      onProfileChange={changeProfile}
      section={section}
      onNewProject={canCreateProject(currentUser) ? () => setEditor({ type: 'project' }) : undefined}
    >
      {loadError && (
        <div className="panel" role="alert">
          <EmptyState
            icon="warning-circle"
            title="No pudimos cargar el espacio"
            action={
              <button
                className="button button-secondary"
                onClick={() => {
                  setLoadError(false);
                  setLoadAttempt(loadAttempt + 1);
                }}
              >
                Reintentar
              </button>
            }
          >
            Revisa que el navegador permita el almacenamiento local e intenta de nuevo.
          </EmptyState>
        </div>
      )}
      {!loadError && !workspace && (
        <div className="panel loading" role="status">
          <span className="spinner" />
          Cargando el espacio de trabajo…
        </div>
      )}
      {visibleWorkspace && (
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard workspace={visibleWorkspace} currentUser={currentUser} onEditTask={taskActions.onEditTask} />
            }
          />
          <Route path="/proyectos" element={<Projects workspace={visibleWorkspace} />} />
          <Route
            path="/proyectos/:projectId"
            element={
              <ProjectDetail
                workspace={workspace}
                currentUser={currentUser}
                visibleTasks={visibleWorkspace.tasks}
                onEditProject={(item) => setEditor({ type: 'project', item })}
                {...taskActions}
              />
            }
          />
          <Route
            path="/tareas"
            element={<Tasks workspace={visibleWorkspace} currentUser={currentUser} {...taskActions} />}
          />
          <Route
            path="*"
            element={
              <div className="panel">
                <EmptyState
                  icon="warning-circle"
                  title="Página inexistente"
                  action={
                    <Link className="button button-secondary" to="/">
                      Volver al resumen
                    </Link>
                  }
                />
              </div>
            }
          />
        </Routes>
      )}
      {editor && (
        <EditorDialog
          editor={editor}
          workspace={workspace}
          taskProjects={managedProjects}
          onClose={() => setEditor(null)}
          onSave={saveEditor}
        />
      )}
      <div className="notice-region" role="status">
        {notice && (
          <div className={`notice ${notice.error ? 'notice-error' : ''}`}>
            <Icon name={notice.error ? 'warning-circle' : 'check-circle'} />
            {notice.message}
            <button className="icon-button" aria-label="Cerrar aviso" onClick={() => setNotice(null)}>
              <Icon name="x" />
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
