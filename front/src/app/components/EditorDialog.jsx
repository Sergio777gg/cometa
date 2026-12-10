import { useEffect, useRef, useState } from 'react';
import { PRIORITIES, PROJECT_STATUSES, ROLE_LABELS, ROLES, taskStatusOptions } from '../model/options.js';
import { daysFromToday } from '../utils/dates.js';
import { validateProject, validateTask } from '../utils/validation.js';
import { Avatar, Icon, Options, Select } from './UI.jsx';

function Field({ name, label, error, children }) {
  const props = {
    id: name,
    name,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${name}-error` : undefined,
  };
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children(props)}
      {error && (
        <small className="field-error" id={`${name}-error`}>
          {error}
        </small>
      )}
    </div>
  );
}

export default function EditorDialog({ editor, workspace, taskProjects, isAdministrator, busy, onClose, onSave, onDelete }) {
  const dialog = useRef(null);
  const deleteButton = useRef(null);
  const cancelDeleteButton = useRef(null);
  const restoreDeleteFocus = useRef(false);
  const isProject = editor.type === 'project';
  const isEditing = Boolean(editor.item);
  const { users, tasks } = workspace;
  const [values, setValues] = useState(() => {
    if (isEditing) return editor.item;
    if (isProject) return { name: '', description: '', status: 'active', leaderId: '', memberIds: [] };
    return {
      title: '',
      description: '',
      projectId: editor.projectId || taskProjects[0]?.id || '',
      assigneeId: '',
      status: 'pending',
      priority: 'medium',
      dueDate: daysFromToday(),
      createdAt: daysFromToday(),
    };
  });
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const project = taskProjects.find((item) => item.id === values.projectId);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (confirmingDelete) {
      cancelDeleteButton.current?.focus();
    } else if (restoreDeleteFocus.current) {
      deleteButton.current?.focus();
      restoreDeleteFocus.current = false;
    }
  }, [confirmingDelete]);

  function change(name, value) {
    setValues({ ...values, [name]: value });
  }

  function changeProject(projectId) {
    const nextProject = taskProjects.find((item) => item.id === projectId);
    const assigneeId = nextProject?.memberIds.includes(values.assigneeId) ? values.assigneeId : '';
    setValues({ ...values, projectId, assigneeId });
  }

  function toggleMember(userId, checked) {
    const memberIds = checked
      ? [...values.memberIds, userId]
      : values.memberIds.filter((id) => id !== userId);
    change('memberIds', memberIds);
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const nextErrors = isProject ? validateProject(values, tasks, users) : validateTask(values, taskProjects);
    setErrors(nextErrors);
    setSaveError('');
    if (Object.keys(nextErrors).length > 0) return;

    const cleanValues = { ...values, description: values.description.trim() };
    if (isProject) cleanValues.name = values.name.trim();
    else cleanValues.title = values.title.trim();

    try {
      await onSave(cleanValues);
    } catch (error) {
      setErrors(error.fields || {});
      setSaveError(error.message);
    }
  }

  function cancelDelete() {
    restoreDeleteFocus.current = true;
    setConfirmingDelete(false);
  }

  async function remove() {
    if (busy) return;
    setDeleteError('');
    try {
      await onDelete();
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  const title = `${isEditing ? 'Editar' : 'Crear'} ${isProject ? 'proyecto' : 'tarea'}`;
  const deleteAction = isProject ? 'Eliminar proyecto' : 'Eliminar tarea';
  const itemName = isProject ? editor.item?.name : editor.item?.title;
  return (
    <dialog
      ref={dialog}
      className={confirmingDelete ? 'editor editor-delete' : 'editor'}
      aria-labelledby={confirmingDelete ? 'delete-title' : 'dialog-title'}
      aria-describedby={confirmingDelete ? 'delete-description' : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (busy) return;
        if (confirmingDelete) cancelDelete();
        else onClose();
      }}
    >
      {confirmingDelete && (
        <>
          <div className="delete-confirmation">
            <span className="square-icon tone-rose"><Icon name="trash" /></span>
            <div>
              <h2 id="delete-title">¿{deleteAction}?</h2>
              <p id="delete-description">
                {isProject ? 'Se eliminará el proyecto ' : 'Se eliminará la tarea '}
                <strong>«{itemName}»</strong>
                {isProject ? ', junto con sus tareas y su historial.' : ' junto con su historial.'}
              </p>
              {deleteError && <p className="field-error" role="alert">{deleteError}</p>}
            </div>
          </div>
          <div className="dialog-actions">
            <button ref={cancelDeleteButton} className="button button-secondary" type="button" disabled={busy} onClick={cancelDelete}>
              Cancelar
            </button>
            <button className="button button-delete" type="button" disabled={busy} onClick={remove}>
              {busy ? 'Eliminando…' : deleteAction}
            </button>
          </div>
        </>
      )}
      <div className="dialog-header" hidden={confirmingDelete}>
        <h2 id="dialog-title">{title}</h2>
        <button className="icon-button" type="button" aria-label="Cerrar formulario" onClick={onClose} disabled={busy}>
          <Icon name="x" />
        </button>
      </div>
      <form onSubmit={submit} noValidate aria-busy={busy} hidden={confirmingDelete}>
        <div className="dialog-fields">
          {isProject ? (
            <>
              <Field name="name" label="Nombre del proyecto" error={errors.name}>
                {(props) => (
                  <input
                    {...props}
                    autoFocus
                    required
                    maxLength={60}
                    value={values.name}
                    onChange={(event) => change('name', event.target.value)}
                  />
                )}
              </Field>
              <Field name="description" label="Descripción" error={errors.description}>
                {(props) => (
                  <textarea
                    {...props}
                    rows="3"
                    maxLength={300}
                    value={values.description}
                    onChange={(event) => change('description', event.target.value)}
                  />
                )}
              </Field>
              <Field name="status" label="Estado" error={errors.status}>
                {(props) => (
                  <Select
                    {...props}
                    value={values.status}
                    onChange={(event) => change('status', event.target.value)}
                  >
                    <Options values={PROJECT_STATUSES} />
                  </Select>
                )}
              </Field>
              <Field name="leaderId" label="Líder del proyecto" error={errors.leaderId}>
                {(props) => (
                  <Select
                    {...props}
                    required
                    disabled={!isAdministrator}
                    value={values.leaderId}
                    onChange={(event) => change('leaderId', event.target.value)}
                  >
                    <option value="">Selecciona un líder</option>
                    {users.filter((user) => user.role === ROLES.leader).map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <fieldset
                className="members-field"
                aria-describedby={errors.memberIds ? 'members-error' : undefined}
              >
                <legend>Integrantes</legend>
                {users.map((user) => (
                  <label className="member-choice" key={user.id}>
                    <input
                      type="checkbox"
                      name="memberIds"
                      value={user.id}
                      checked={values.memberIds.includes(user.id)}
                      onChange={(event) => toggleMember(user.id, event.target.checked)}
                    />
                    <Avatar user={user} />
                    <span>
                      <strong>{user.name}</strong>
                      <small>{ROLE_LABELS[user.role]}</small>
                    </span>
                  </label>
                ))}
                {errors.memberIds && (
                  <small className="field-error" id="members-error">
                    {errors.memberIds}
                  </small>
                )}
              </fieldset>
            </>
          ) : (
            <>
              <Field name="title" label="Título de la tarea" error={errors.title}>
                {(props) => (
                  <input
                    {...props}
                    autoFocus
                    required
                    maxLength={80}
                    value={values.title}
                    onChange={(event) => change('title', event.target.value)}
                  />
                )}
              </Field>
              <Field name="description" label="Descripción" error={errors.description}>
                {(props) => (
                  <textarea
                    {...props}
                    rows="2"
                    maxLength={300}
                    value={values.description}
                    onChange={(event) => change('description', event.target.value)}
                  />
                )}
              </Field>
              <div className="form-grid">
                <Field name="projectId" label="Proyecto" error={errors.projectId}>
                  {(props) => (
                    <Select
                      {...props}
                      required
                      value={values.projectId}
                      onChange={(event) => changeProject(event.target.value)}
                    >
                      {taskProjects.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field name="assigneeId" label="Responsable" error={errors.assigneeId}>
                  {(props) => (
                    <Select
                      {...props}
                      value={values.assigneeId}
                      onChange={(event) => change('assigneeId', event.target.value)}
                    >
                      <option value="">Sin responsable</option>
                      {users
                        .filter((user) => project?.memberIds.includes(user.id))
                        .map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.name}
                          </option>
                        ))}
                    </Select>
                  )}
                </Field>
                <Field name="status" label="Estado" error={errors.status}>
                  {(props) => (
                    <Select
                      {...props}
                      value={values.status}
                      onChange={(event) => change('status', event.target.value)}
                    >
                      <Options values={taskStatusOptions(editor.item?.status)} />
                    </Select>
                  )}
                </Field>
                <Field name="priority" label="Prioridad" error={errors.priority}>
                  {(props) => (
                    <Select
                      {...props}
                      value={values.priority}
                      onChange={(event) => change('priority', event.target.value)}
                    >
                      <Options values={PRIORITIES} />
                    </Select>
                  )}
                </Field>
              </div>
              <Field name="dueDate" label="Fecha límite" error={errors.dueDate}>
                {(props) => (
                  <input
                    {...props}
                    type="date"
                    required
                    min={values.createdAt}
                    value={values.dueDate}
                    onChange={(event) => change('dueDate', event.target.value)}
                  />
                )}
              </Field>
            </>
          )}
          {Object.keys(errors).length > 0 && (
            <p className="field-error" role="alert">
              Revisa los campos indicados.
            </p>
          )}
          {saveError && (
            <p className="field-error" role="alert">
              {saveError}
            </p>
          )}
        </div>
        <div className="dialog-actions">
          {isEditing && (
            <button
              ref={deleteButton}
              className="button button-secondary button-danger"
              type="button"
              disabled={busy}
              onClick={() => {
                setDeleteError('');
                setConfirmingDelete(true);
              }}
            >
              {deleteAction}
            </button>
          )}
          <button className="button button-secondary" type="button" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy ? 'Procesando…' : isEditing ? 'Guardar cambios' : title}
          </button>
        </div>
      </form>
    </dialog>
  );
}
