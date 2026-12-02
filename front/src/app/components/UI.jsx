export function Icon({ name, className = '' }) {
  return <i className={`ph ph-${name} ${className}`} aria-hidden="true" />;
}

export function Avatar({ user }) {
  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('');
  return (
    <span className={`avatar tone-${user.tone}`} aria-hidden="true">
      {initials}
    </span>
  );
}

export function Badge({ tone, children }) {
  return (
    <span className={`badge tone-${tone}`}>
      <span className="status-dot" />
      {children}
    </span>
  );
}

export function EmptyState({ icon = 'tray', title, children, action }) {
  return (
    <div className="empty-state">
      <span className="square-icon tone-violet">
        <Icon name={icon} />
      </span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Select({ children, ...props }) {
  return (
    <span className="select-wrap">
      <select {...props}>{children}</select>
      <Icon name="caret-down" />
    </span>
  );
}

export function Options({ values }) {
  return Object.entries(values).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}
