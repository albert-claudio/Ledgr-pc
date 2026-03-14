import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { loginWithPassword } from '../lib/auth';
import { useSupabaseAuth } from '../providers/SupabaseAuthProvider';
import './css/login.css';

const EMAIL_REGEX = /\S+@\S+\.\S+/;

type Credentials = {
  email: string;
  password: string;
};

type LoginResult = {
  success: boolean;
  message?: string;
  redirectTo?: string;
};

type LoginProps = {
  onLogin?: (credentials: Credentials) => Promise<LoginResult> | LoginResult;
};

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return 'Nao foi possivel entrar. Tente novamente.';
}

export default function Login({ onLogin }: LoginProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { configError } = useSupabaseAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [successVisible, setSuccessVisible] = useState(false);

  useEffect(() => {
    const prefill = searchParams.get('email');
    if (prefill) setEmail(prefill);
  }, [searchParams]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErr(null);
    setOk(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password.trim()) {
      setErr('Preencha e-mail e senha.');
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setErr('E-mail invalido.');
      return;
    }

    setLoading(true);
    try {
      const result = onLogin
        ? await onLogin({ email: cleanEmail, password })
        : await loginWithPassword(cleanEmail, password);

      if (!result.success) {
        setErr(result.message || 'E-mail ou senha incorretos.');
        return;
      }

      setOk('Login realizado com sucesso.');
      setSuccessVisible(true);
      setTimeout(() => {
        navigate(result.redirectTo || '/home');
      }, 1000);
    } catch (error) {
      setErr(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-shell">
        <aside className="login-hero" aria-label="Apresentacao da plataforma">
          <div className="login-hero-badge">LEDGR</div>
          <h1 className="login-hero-title">Seu hub para colecoes, perfil e comunidade gamer.</h1>
          <p className="login-hero-text">
            Acesse sua conta para continuar sua jornada, gerenciar seu perfil e acompanhar seu progresso.
          </p>
          <ul className="login-hero-list">
            <li>Organize seus dados em um painel unico</li>
            <li>Atualize perfil e acompanhe atividades</li>
            <li>Navegue com foco em desempenho no desktop</li>
          </ul>
        </aside>

        <section className="login-card" aria-label="Formulario de login">
          <div className="login-logo" aria-hidden="true">
            L
          </div>

          <h2 className="login-title">Bem-vindo ao Ledgr</h2>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label className="login-label" htmlFor="email">
                E-mail
              </label>
              <input
                id="email"
                className="login-input"
                type="email"
                placeholder="Coloque seu e-mail"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="login-field">
              <label className="login-label" htmlFor="password">
                Senha
              </label>
              <div className="login-password-wrap">
                <input
                  id="password"
                  className="login-input login-input-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Coloque sua senha"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  className="login-toggle"
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {err ? <p className="login-message login-message-error">{err}</p> : null}
            {ok ? <p className="login-message login-message-ok">{ok}</p> : null}
            {configError ? <p className="login-message login-message-error">{configError}</p> : null}

            <div className="login-links">
              <Link className="login-link" to="/signup">
                Criar conta
              </Link>
              <Link className="login-link" to="/reset">
                Esqueceu sua senha
              </Link>
            </div>

            <button className="login-button" type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </section>
      </section>

      {successVisible ? (
        <div className="login-overlay" role="dialog" aria-modal="true" aria-label="Login realizado">
          <div className="login-popup">
            <strong className="login-popup-title">Login realizado com sucesso</strong>
            <p className="login-popup-text">Redirecionando...</p>
          </div>
        </div>
      ) : null}
    </main>
  );
}
