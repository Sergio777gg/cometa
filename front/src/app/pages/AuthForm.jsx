import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import PublicLayout from '../components/PublicLayout.jsx';
import { useAuth } from '../services/auth.jsx';

function AuthField({ label, name, error, hint, ...input }) {
  const descriptions = [hint && name + '-hint', error && name + '-error'].filter(Boolean);
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} required aria-invalid={Boolean(error)}
        aria-describedby={descriptions.length ? descriptions.join(' ') : undefined} {...input} />
      {hint && <small className="muted" id={name + '-hint'}>{hint}</small>}
      {error && <small className="field-error" id={name + '-error'} role="alert">{error}</small>}
    </div>
  );
}

export default function AuthForm({ registration = false }) {
  const { login, register } = useAuth();
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const title = registration ? 'Crear cuenta' : 'Iniciar sesión';
  const fieldErrors = error?.fields;
  const hasFieldError = Boolean(fieldErrors?.email || fieldErrors?.password || (registration && fieldErrors?.name));

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const credentials = { email: data.get('email').trim(), password: data.get('password') };
    setBusy(true);
    setError(null);
    try {
      if (registration) await register({ ...credentials, name: data.get('name').trim() });
      else await login(credentials);
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicLayout>
      <section className="panel login-card" aria-labelledby="auth-title">
        <h1 id="auth-title">{title}</h1>
        <form onSubmit={submit} aria-busy={busy}>
          {registration && <AuthField label="Nombre completo" name="name" autoComplete="name" minLength={2}
            maxLength={80} autoFocus error={fieldErrors?.name} />}
          <AuthField label="Correo electrónico" name="email" type="email" autoComplete="username"
            maxLength={254} autoFocus={!registration} error={fieldErrors?.email} />
          <AuthField label="Contraseña" name="password" type="password" maxLength={128}
            autoComplete={registration ? 'new-password' : 'current-password'}
            minLength={registration ? 12 : undefined} hint={registration ? 'Usa al menos 12 caracteres.' : undefined}
            error={fieldErrors?.password} />
          {error && !hasFieldError && <p className="field-error" role="alert">{error.message}</p>}
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy ? (registration ? 'Creando cuenta…' : 'Ingresando…') : title}
          </button>
        </form>
        <p className="auth-switch">
          {registration ? '¿Ya tienes cuenta?' : '¿Todavía no tienes cuenta?'}{' '}
          <Link className="text-link" to={registration ? '/iniciar-sesion' : '/registro'} state={state}>
            {registration ? 'Iniciar sesión' : 'Crear cuenta'}
          </Link>
        </p>
      </section>
    </PublicLayout>
  );
}
