import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { checkUsernameAvailability, signupWithPassword } from '../lib/auth';
import { useSupabaseAuth } from '../providers/SupabaseAuthProvider';
import './css/signup.css';

const EMAIL_REGEX = /\S+@\S+\.\S+/;
const USERNAME_REGEX = /^[a-zA-Z0-9_.]{3,20}$/;

type SignupPayload = {
  username: string;
  email: string;
  password: string;
};

type SignupResult = {
  success: boolean;
  message?: string;
  redirectTo?: string;
};

type UsernameCheckResult = {
  available: boolean;
  message?: string;
  suggestions?: string[];
};

type SignupProps = {
  onSignup?: (payload: SignupPayload) => Promise<SignupResult> | SignupResult;
  onCheckUsername?: (username: string) => Promise<UsernameCheckResult> | UsernameCheckResult;
};

function normalizeSuggestions(items: string[] | undefined) {
  if (!items?.length) return [];
  return [...new Set(items.map((item) => item.trim()).filter(Boolean))].slice(0, 5);
}

function buildLocalSuggestions(username: string) {
  const base = username.replace(/[^a-z0-9_.]/g, '').slice(0, 14) || 'user';
  const year = new Date().getFullYear();
  const suggestions = [
    `${base}${Math.floor(10 + Math.random() * 89)}`,
    `${base}_${Math.floor(100 + Math.random() * 899)}`,
    `${base}.${year}`,
    `${base}_${base.slice(0, 3) || 'dev'}`,
    `${base}${base.length}`
  ];
  return normalizeSuggestions(suggestions);
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return 'Nao foi possivel criar sua conta. Tente novamente.';
}

export default function Signup({ onSignup, onCheckUsername }: SignupProps) {
  const navigate = useNavigate();
  const { configError } = useSupabaseAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [usernameHint, setUsernameHint] = useState<string | null>(null);

  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [successVisible, setSuccessVisible] = useState(false);

  useEffect(() => {
    const slug = username.trim().toLowerCase();
    if (slug.length < 3) {
      setChecking(false);
      setAvailable(null);
      setSuggestions([]);
      setUsernameHint(null);
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setChecking(true);
      try {
        const result = onCheckUsername
          ? await onCheckUsername(slug)
          : await checkUsernameAvailability(slug);

        if (!active) return;

        setAvailable(result.available);
        setSuggestions(result.available ? [] : normalizeSuggestions(result.suggestions ?? buildLocalSuggestions(slug)));
        setUsernameHint(result.message || null);
      } catch {
        if (!active) return;
        setAvailable(null);
        setSuggestions(buildLocalSuggestions(slug));
        setUsernameHint('Nao foi possivel verificar agora.');
      } finally {
        if (active) setChecking(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [onCheckUsername, username]);

  function validate() {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim();

    if (!cleanUsername) return 'Escolha um username.';
    if (!USERNAME_REGEX.test(cleanUsername)) {
      return 'Username deve ter 3 a 20 caracteres (letras, numeros, _ ou .).';
    }

    if (!cleanEmail) return 'Preencha o e-mail.';
    if (!EMAIL_REGEX.test(cleanEmail)) return 'E-mail invalido.';

    if (password.length < 6) return 'Senha precisa ter pelo menos 6 caracteres.';
    if (password !== confirmPassword) return 'As senhas nao batem.';

    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErr(null);
    setOk(null);

    const validationError = validate();
    if (validationError) {
      setErr(validationError);
      return;
    }

    if (available === false) {
      setErr('Username indisponivel. Escolha uma sugestao.');
      return;
    }

    setLoading(true);
    try {
      const cleanUsername = username.trim().toLowerCase();
      const cleanEmail = email.trim();

      const result = onSignup
        ? await onSignup({ username: cleanUsername, email: cleanEmail, password })
        : await signupWithPassword({ username: cleanUsername, email: cleanEmail, password });

      if (!result.success) {
        setErr(result.message || 'Nao foi possivel criar sua conta.');
        return;
      }

      setOk('Cadastro realizado com sucesso.');
      setSuccessVisible(true);

      setTimeout(() => {
        const defaultTarget = `/login?email=${encodeURIComponent(cleanEmail)}`;
        navigate(result.redirectTo || defaultTarget);
      }, 1100);
    } catch (error) {
      setErr(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="signup-page">
      <section className="signup-shell">
        <aside className="signup-hero" aria-label="Resumo da conta Ledgr">
          <div className="signup-hero-badge">NOVO USUARIO</div>
          <h1 className="signup-hero-title">Crie sua conta e personalize seu espaco no Ledgr.</h1>
          <p className="signup-hero-text">
            Em poucos passos voce habilita seu perfil, sincroniza dados e acessa o painel completo da plataforma.
          </p>
          <ul className="signup-hero-list">
            <li>Escolha um username unico para seu perfil</li>
            <li>Gerencie suas informacoes em um unico lugar</li>
            <li>Acesse com performance total no desktop e mobile</li>
          </ul>
        </aside>

        <section className="signup-card" aria-label="Formulario de cadastro">
          <div className="signup-logo" aria-hidden="true">
            L
          </div>

          <h2 className="signup-title">Crie sua conta</h2>

          <form className="signup-form" onSubmit={handleSubmit}>
            <div className="signup-field">
              <label className="signup-label" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                className="signup-input"
                type="text"
                autoComplete="username"
                placeholder="Seu username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>

            {checking ? <p className="signup-hint">Verificando disponibilidade...</p> : null}
            {!checking && available === true ? <p className="signup-hint signup-hint-ok">Username disponivel.</p> : null}
            {!checking && available === false ? (
              <p className="signup-hint signup-hint-error">Username indisponivel. Escolha uma sugestao.</p>
            ) : null}
            {!checking && usernameHint ? <p className="signup-hint">{usernameHint}</p> : null}

            {suggestions.length > 0 ? (
              <div className="signup-suggestions" role="list" aria-label="Sugestoes de username">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    className="signup-suggestion"
                    type="button"
                    onClick={() => setUsername(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="signup-field">
              <label className="signup-label" htmlFor="email">
                E-mail
              </label>
              <input
                id="email"
                className="signup-input"
                type="email"
                autoComplete="email"
                placeholder="Seu e-mail"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="signup-field">
              <label className="signup-label" htmlFor="password">
                Senha
              </label>
              <div className="signup-password-wrap">
                <input
                  id="password"
                  className="signup-input signup-input-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Senha (minimo 6 caracteres)"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button className="signup-toggle" type="button" onClick={() => setShowPassword((current) => !current)}>
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <div className="signup-field">
              <label className="signup-label" htmlFor="confirm-password">
                Confirmar senha
              </label>
              <div className="signup-password-wrap">
                <input
                  id="confirm-password"
                  className="signup-input signup-input-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repita sua senha"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
                <button
                  className="signup-toggle"
                  type="button"
                  onClick={() => setShowConfirmPassword((current) => !current)}
                >
                  {showConfirmPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {err ? <p className="signup-message signup-message-error">{err}</p> : null}
            {ok ? <p className="signup-message signup-message-ok">{ok}</p> : null}
            {configError ? <p className="signup-message signup-message-error">{configError}</p> : null}

            <button className="signup-button" type="submit" disabled={loading}>
              {loading ? 'Criando conta...' : 'Criar conta'}
            </button>

            <p className="signup-footer">
              Ja tem conta?{' '}
              <Link className="signup-link" to="/login">
                Entrar
              </Link>
            </p>
          </form>
        </section>
      </section>

      {successVisible ? (
        <div className="signup-overlay" role="dialog" aria-modal="true" aria-label="Cadastro realizado">
          <div className="signup-popup">
            <strong className="signup-popup-title">Cadastro feito com sucesso</strong>
            <p className="signup-popup-text">Redirecionando para login...</p>
          </div>
        </div>
      ) : null}
    </main>
  );
}
