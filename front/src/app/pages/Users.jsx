import { Avatar, EmptyState, Options, Select } from '../components/UI.jsx';
import { ROLE_LABELS, ROLES } from '../model/options.js';
import { useApi } from '../services/useApi.js';

const editableRoles = { member: ROLE_LABELS.member, leader: ROLE_LABELS.leader };

export default function Users({ revision, onRoleChange, onSessionExpired, busy }) {
  const { data: users, error, retry } = useApi('/users', revision, onSessionExpired);

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Usuarios</h1>
          <p>Asigna el rol de líder para poder designar a esa persona en un proyecto.</p>
        </div>
      </div>
      <section className="panel" aria-label="Cuentas y roles">
        {error ? (
          <EmptyState icon="warning-circle" title="No pudimos cargar los usuarios" action={
            <button className="button button-secondary" type="button" onClick={retry}>Reintentar</button>
          }>{error.message}</EmptyState>
        ) : !users ? (
          <div className="loading" role="status"><span className="spinner" /> Cargando usuarios…</div>
        ) : (
          <table className="task-table users-table">
            <thead><tr><th scope="col">Usuario</th><th scope="col">Correo electrónico</th><th scope="col">Rol</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="task-name"><span className="assignee"><Avatar user={user} />{user.name}</span></td>
                  <td data-label="Correo electrónico">{user.email}</td>
                  <td data-label="Rol">
                    {user.role === ROLES.administrator ? ROLE_LABELS[user.role] : (
                      <Select
                        id={'rol-usuario-' + user.id}
                        aria-label={'Rol de ' + user.email}
                        value={user.role}
                        disabled={busy}
                        onChange={(event) => onRoleChange(user, event.target.value)}
                      >
                        <Options values={editableRoles} />
                      </Select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
