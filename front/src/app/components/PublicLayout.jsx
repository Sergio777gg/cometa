import { Link } from 'react-router';
import { Icon } from './UI.jsx';

export default function PublicLayout({ children, className = '', headerContent }) {
  return (
    <div className={['public-shell', className].filter(Boolean).join(' ')}>
      <header className="public-header">
        <Link className="brand public-brand" to="/" aria-label="Inicio de CoMeta">
          <span className="brand-mark"><Icon name="shooting-star" /></span>
          CoMeta
        </Link>
        {headerContent}
      </header>
      <main>{children}</main>
    </div>
  );
}
