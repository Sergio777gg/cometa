import { useEffect, useRef } from 'react';
import { TASK_STATUSES } from '../model/options.js';
import { useApi } from '../services/useApi.js';
import { Icon } from './UI.jsx';

const datetime = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

export default function HistoryDialog({ task, onClose, onSessionExpired }) {
  const dialog = useRef(null);
  const { data, error, retry } = useApi('/tasks/' + task.id + '/history', null, onSessionExpired);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} className="editor" aria-labelledby="history-title" onCancel={(event) => {
      event.preventDefault();
      onClose();
    }}>
      <div className="dialog-header">
        <h2 id="history-title">Historial de estados</h2>
        <button className="icon-button" type="button" aria-label="Cerrar historial" onClick={onClose}>
          <Icon name="x" />
        </button>
      </div>
      <div className="dialog-fields">
        <strong>{task.title}</strong>
        {error ? (
          <div role="alert">
            <p className="field-error">{error.message}</p>
            <button className="text-link" type="button" onClick={retry}>Reintentar</button>
          </div>
        ) : !data ? (
          <p role="status">Cargando historial…</p>
        ) : !data.length ? (
          <p>Todavía no hay cambios registrados.</p>
        ) : (
          <ol className="history-list">
            {data.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.previousStatus
                  ? TASK_STATUSES[entry.previousStatus] + ' → ' + TASK_STATUSES[entry.status]
                  : 'Tarea creada como ' + TASK_STATUSES[entry.status].toLocaleLowerCase('es')}</strong>
                <span>{entry.actorName} · <time dateTime={entry.changedAt}>{datetime.format(new Date(entry.changedAt))}</time></span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </dialog>
  );
}
