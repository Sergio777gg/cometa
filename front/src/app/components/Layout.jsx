import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { formatToday } from '../utils/dates.js';
import { Avatar, Icon, Select } from './UI.jsx';

const navigation = [
  { to: '/', label: 'Resumen', icon: 'squares-four', end: true },
  { to: '/proyectos', label: 'Proyectos', icon: 'folder-simple' },
  { to: '/tareas', label: 'Tareas', icon: 'list-checks' },
];

export default function Layout({ currentUser, users, onProfileChange, section, onNewProject, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="shell">
      <a className="skip-link" href="#contenido">
        Ir al contenido
      </a>
      <aside className={`sidebar ${menuOpen ? 'menu-open' : ''}`}>
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">
            <Icon name="shooting-star" />
          </span>
          <span>CoMeta</span>
        </Link>
        <button
          className="icon-button menu-toggle"
          type="button"
          aria-label="Menú de navegación"
          aria-controls="navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? 'x' : 'list'} />
        </button>
        <nav className="navigation" id="navigation" aria-label="Navegación principal">
          <p>Espacio de trabajo</p>
          {navigation.map(({ to, label, icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)}>
              <Icon name={icon} />
              {label}
            </NavLink>
          ))}
        </nav>
        {currentUser && (
          <div className="profile">
            <div className="profile-summary">
              <Avatar user={currentUser} />
              <div>
                <strong>{currentUser.name}</strong>
                <span>{currentUser.role}</span>
              </div>
            </div>
            <label htmlFor="demo-profile">Perfil de demostración</label>
            <Select id="demo-profile" value={currentUser.id} onChange={(event) => onProfileChange(event.target.value)}>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>
          </div>
        )}
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Espacio de trabajo</span>
            <Icon name="caret-right" />
            <strong>{section}</strong>
          </div>
          <div className="topbar-actions">
            <span className="today">
              <Icon name="calendar-blank" />
              {formatToday()}
            </span>
            {onNewProject && (
              <button className="button button-primary" onClick={onNewProject}>
                <Icon name="plus" />
                Nuevo proyecto
              </button>
            )}
          </div>
        </header>
        <main className="content" id="contenido">
          {children}
        </main>
      </div>
    </div>
  );
}
