import { useEffect, useRef, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router';
import Layout from './components/Layout.jsx';
import EditorDialog from './components/EditorDialog.jsx';
import HistoryDialog from './components/HistoryDialog.jsx';
import { EmptyState, Icon } from './components/UI.jsx';
import { TASK_STATUSES } from './model/options.js';
import { canCreateProject, canManageProject } from './model/permissions.js';
import { api } from './services/api.js';
import { useAuth } from './services/auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Tasks from './pages/Tasks.jsx';
import Users from './pages/Users.jsx';

export default function Workspace() {
  const [workspace, setWorkspace] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [editor, setEditor] = useState(null);
  const [history, setHistory] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const activeChange = useRef(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user: sessionUser, logout, expire } = useAuth();
  const currentUser = workspace?.currentUser ?? sessionUser;
  const managedProjects = workspace?.projects.filter((project) => canManageProject(currentUser, project)) ?? [];
  const isAdministrator = canCreateProject(currentUser);
  const taskActions = {
    onNewTask: managedProjects.length ? (projectId) => setEditor({ type: 'task', projectId }) : undefined,
    onEditTask: managedProjects.length ? editTask : undefined,
    onTaskStatus: updateTaskStatus,
    onHistory: setHistory,
    onSessionExpired: expire,
    busy,
  };
  let section = 'Resumen';
  if (pathname.startsWith('/proyectos')) section = 'Proyectos';
  if (pathname.startsWith('/tareas')) section = 'Tareas';
  if (pathname.startsWith('/usuarios')) section = 'Usuarios';

  useEffect(() => {
    const controller = new AbortController();
    api('/workspace', { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setWorkspace(data); })
      .catch((error) => {
        if (!controller.signal.aborted) {
          if (error.status === 401) expire();
          else setLoadError(error.message);
        }
      });
    return () => controller.abort();
  }, [loadAttempt, expire]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  function reload() {
    setLoadError('');
    setLoadAttempt((attempt) => attempt + 1);
  }

  async function signOut() {
    if (activeChange.current) return;
    activeChange.current = true;
    setBusy(true);
    try {
      await logout();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    } finally {
      activeChange.current = false;
      setBusy(false);
    }
  }

  async function change(path, options, message) {
    if (activeChange.current) return;
    activeChange.current = true;
    setBusy(true);
    try {
      const result = await api(path, options);
      try {
        setWorkspace(await api('/workspace'));
        setNotice({ message });
      } catch (error) {
        if (error.status === 401) expire();
        else {
          setWorkspace(null);
          setLoadError('El cambio se guardó. ' + error.message);
        }
      }
      return result;
    } catch (error) {
      if (error.status === 401) expire();
      throw error;
    } finally {
      activeChange.current = false;
      setBusy(false);
    }
  }

  async function saveEditor(values) {
    const id = editor.item?.id;
    const method = id ? 'PUT' : 'POST';
    if (editor.type === 'project') {
      const { name, description, status, leaderId, memberIds } = values;
      const result = await change(id ? '/projects/' + id : '/projects', {
        method, body: { name, description, status, leaderId, memberIds },
      }, id ? 'Proyecto actualizado.' : 'Proyecto creado.');
      if (!id && result) navigate('/proyectos/' + result.id);
    } else {
      const { projectId, title, description, status, priority, dueDate, assigneeId } = values;
      await change(id ? '/tasks/' + id : '/tasks', {
        method, body: { projectId, title, description, status, priority, dueDate, assigneeId: assigneeId || null },
      }, id ? 'Tarea actualizada.' : 'Tarea creada.');
    }
    setEditor(null);
  }

  async function deleteEditor() {
    const isProject = editor.type === 'project';
    const resource = isProject ? 'projects' : 'tasks';
    await change('/' + resource + '/' + editor.item.id, { method: 'DELETE' }, isProject ? 'Proyecto eliminado.' : 'Tarea eliminada.');
    setEditor(null);
    if (isProject) navigate('/proyectos');
  }

  async function updateTaskStatus(task, status) {
    if (task.status === status) return;
    try {
      await change('/tasks/' + task.id + '/status', { method: 'PATCH', body: { status } },
        'Estado actualizado a «' + TASK_STATUSES[status] + '».');
    } catch (error) {
      if (error.status !== 401) setNotice({ message: error.message, error: true });
    }
  }

  function editTask(item) {
    setEditor({ type: 'task', item: { ...item, assigneeId: item.assigneeId || '' } });
  }

  async function updateRole(user, role) {
    if (user.role === role) return;
    try {
      await change('/users/' + user.id + '/role', { method: 'PATCH', body: { role } },
        'Se actualizó el rol de ' + user.name + '.');
    } catch (error) {
      if (error.status !== 401) setNotice({ message: error.message, error: true });
    }
  }

  return (
    <Layout
      currentUser={currentUser}
      section={section}
      onLogout={signOut}
      busy={busy}
      onNewProject={workspace && isAdministrator ? () => setEditor({ type: 'project' }) : undefined}
    >
      {loadError ? (
        <div className="panel" role="alert">
          <EmptyState icon="warning-circle" title="No pudimos cargar el espacio" action={
            <button className="button button-secondary" onClick={reload}>Reintentar</button>
          }>
            {loadError}
          </EmptyState>
        </div>
      ) : !workspace && (
        <div className="panel loading" role="status">
          <span className="spinner" />
          Cargando el espacio de trabajo…
        </div>
      )}
      {workspace && (
        <Routes>
          <Route path="/" element={<Dashboard workspace={workspace} currentUser={currentUser} {...taskActions} />} />
          <Route path="/proyectos" element={<Projects workspace={workspace} />} />
          <Route path="/proyectos/:projectId" element={
            <ProjectDetail
              workspace={workspace}
              currentUser={currentUser}
              onEditProject={(item) => setEditor({ type: 'project', item })}
              {...taskActions}
            />
          } />
          <Route path="/tareas" element={<Tasks workspace={workspace} currentUser={currentUser} {...taskActions} />} />
          <Route path="/usuarios" element={isAdministrator ? (
            <Users revision={workspace.users} onRoleChange={updateRole} onSessionExpired={expire} busy={busy} />
          ) : (
            <div className="panel">
              <EmptyState icon="warning-circle" title="Acceso restringido" action={
                <Link className="button button-secondary" to="/">Volver al resumen</Link>
              }>Solo administración puede gestionar los roles.</EmptyState>
            </div>
          )} />
          <Route path="*" element={
            <div className="panel">
              <EmptyState icon="warning-circle" title="Página inexistente" action={
                <Link className="button button-secondary" to="/">Volver al resumen</Link>
              } />
            </div>
          } />
        </Routes>
      )}
      {workspace && editor && (
        <EditorDialog
          editor={editor}
          workspace={workspace}
          taskProjects={managedProjects}
          isAdministrator={isAdministrator}
          busy={busy}
          onClose={() => setEditor(null)}
          onSave={saveEditor}
          onDelete={deleteEditor}
        />
      )}
      {history && <HistoryDialog task={history} onClose={() => setHistory(null)} onSessionExpired={expire} />}
      <div className="notice-region" role="status">
        {notice && (
          <div className={'notice' + (notice.error ? ' notice-error' : '')}>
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
