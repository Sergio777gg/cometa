import { Navigate, Route, Routes, useLocation } from 'react-router';
import { EmptyState } from './components/UI.jsx';
import AuthForm from './pages/AuthForm.jsx';
import Home from './pages/Home.jsx';
import { useAuth } from './services/auth.jsx';
import Workspace from './Workspace.jsx';

export default function App() {
  const { user, status, error, retry } = useAuth();
  const { pathname, search, hash, state } = useLocation();
  const returnPath = typeof state?.from === 'string' && /^\/(?![/\\])/.test(state.from) ? state.from : '/';

  if (status === 'checking') {
    return <main className="public-shell"><div className="panel loading" role="status">
      <span className="spinner" /> Comprobando la sesión…
    </div></main>;
  }

  function protectedPage() {
    if (user) return <Workspace key={user.id} />;
    if (pathname === '/') return <Home />;
    if (status === 'signed-out') return <Navigate to="/" replace />;
    if (error) {
      return <main className="public-shell"><div className="panel" role="alert">
        <EmptyState icon="warning-circle" title="No pudimos comprobar tu sesión" action={
          <button type="button" className="button button-secondary" onClick={retry}>Reintentar</button>
        }>{error.message}</EmptyState>
      </div></main>;
    }
    return <Navigate to="/iniciar-sesion" replace state={{ from: pathname + search + hash }} />;
  }

  return (
    <Routes>
      <Route path="/iniciar-sesion" element={user
        ? <Navigate to={returnPath} replace /> : <AuthForm key="login" />} />
      <Route path="/registro" element={user
        ? <Navigate to={returnPath} replace /> : <AuthForm key="register" registration />} />
      <Route path="/*" element={protectedPage()} />
    </Routes>
  );
}
