import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { updatePassword } from '../lib/auth';
import { useSupabaseAuth } from '../providers/SupabaseAuthProvider';
import './css/reset-password.css';

export default function ResetPassword() {
  const navigate = useNavigate();
  const { configError, user } = useSupabaseAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErr(null);
    setOk(null);

    if (!user) {
      setErr('Sessao de recuperacao nao encontrada. Abra o link recebido por e-mail novamente.');
      return;
    }

    if (password.trim().length < 6) {
      setErr('A nova senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setErr('As senhas nao coincidem.');
      return;
    }

    setLoading(true);
    try {
      const result = await updatePassword(password);

      if (!result.success) {
        setErr(result.message || 'Nao foi possivel atualizar a senha.');
        return;
      }

      setOk(result.message || 'Senha atualizada com sucesso.');
      window.setTimeout(() => navigate(result.redirectTo || '/home'), 900);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Nao foi possivel atualizar a senha.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="reset-password-page">
      <section className="reset-password-shell" aria-label="Atualizacao de senha">
        <div className="reset-password-logo" aria-hidden="true">
          L
        </div>

        <h1 className="reset-password-title">Nova senha</h1>
        <p className="reset-password-subtitle">Defina uma nova senha para concluir sua recuperacao.</p>

        <form className="reset-password-form" onSubmit={handleSubmit}>
          <input
            className="reset-password-input"
            type="password"
            placeholder="Nova senha"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <input
            className="reset-password-input"
            type="password"
            placeholder="Confirmar nova senha"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />

          {err ? <p className="reset-password-message reset-password-message-error">{err}</p> : null}
          {ok ? <p className="reset-password-message reset-password-message-ok">{ok}</p> : null}
          {configError ? <p className="reset-password-message reset-password-message-error">{configError}</p> : null}

          <button className="reset-password-button" type="submit" disabled={loading}>
            {loading ? 'Atualizando...' : 'Salvar nova senha'}
          </button>

          <p className="reset-password-footer">
            <Link className="reset-password-link" to="/login">
              Voltar ao login
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}
