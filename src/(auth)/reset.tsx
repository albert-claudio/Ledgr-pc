import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { sendResetEmail } from '../lib/auth';
import { useSupabaseAuth } from '../providers/SupabaseAuthProvider';
import './css/reset.css';

const EMAIL_REGEX = /\S+@\S+\.\S+/;

type ResetResult = {
  success: boolean;
  message?: string;
};

type ResetProps = {
  onSendReset?: (email: string) => Promise<ResetResult> | ResetResult;
};

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return 'Nao foi possivel enviar o e-mail. Tente novamente.';
}

export default function Reset({ onSendReset }: ResetProps) {
  const { configError } = useSupabaseAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErr(null);
    setMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErr('Preencha o e-mail.');
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setErr('E-mail invalido.');
      return;
    }

    setLoading(true);
    try {
      const result = onSendReset
        ? await onSendReset(cleanEmail)
        : await sendResetEmail(cleanEmail);

      if (!result.success) {
        setErr(result.message || 'Nao foi possivel enviar o e-mail.');
        return;
      }

      setMsg(result.message || 'Enviamos o link de recuperacao. Verifique sua caixa de entrada e spam.');
    } catch (error) {
      setErr(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="reset-page">
      <section className="reset-shell" aria-label="Recuperacao de senha">
        <div className="reset-logo" aria-hidden="true">
          L
        </div>

        <h1 className="reset-title">Redefinir senha</h1>
        <p className="reset-subtitle">Informe seu e-mail para receber o link de recuperacao.</p>

        <form className="reset-form" onSubmit={handleSubmit}>
          <div className="reset-field">
            <label className="reset-label" htmlFor="email">
              E-mail
            </label>
            <input
              id="email"
              className="reset-input"
              type="email"
              placeholder="Seu e-mail"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          {err ? <p className="reset-message reset-message-error">{err}</p> : null}
          {msg ? <p className="reset-message reset-message-ok">{msg}</p> : null}
          {configError ? <p className="reset-message reset-message-error">{configError}</p> : null}

          <button className="reset-button" type="submit" disabled={loading}>
            {loading ? 'Enviando...' : 'Enviar link'}
          </button>

          <p className="reset-footer">
            <Link className="reset-link" to="/login">
              Voltar ao login
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}
