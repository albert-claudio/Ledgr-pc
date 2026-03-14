import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { resendSignupEmail } from '../lib/auth';
import { useSupabaseAuth } from '../providers/SupabaseAuthProvider';
import './css/check-email.css';

type ResendResult = {
  success: boolean;
  message?: string;
};

type CheckEmailProps = {
  onResend?: (email: string) => Promise<ResendResult> | ResendResult;
};

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return 'Nao foi possivel reenviar o e-mail. Tente novamente em 1 minuto.';
}

export default function CheckEmail({ onResend }: CheckEmailProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { configError } = useSupabaseAuth();
  const email = searchParams.get('email')?.trim() ?? '';

  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function handleResend() {
    setErr(null);
    setOk(null);

    if (!email) {
      setErr('E-mail nao informado.');
      return;
    }

    setLoading(true);
    try {
      const result = onResend
        ? await onResend(email)
        : await resendSignupEmail(email);

      if (!result.success) {
        setErr(result.message || 'Nao foi possivel reenviar o e-mail agora.');
        return;
      }

      setSent(true);
      setOk(result.message || 'E-mail reenviado com sucesso. Confira caixa de entrada e spam.');
    } catch (error) {
      setErr(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  function openMailApp() {
    window.location.href = 'mailto:';
  }

  return (
    <main className="check-email-page">
      <section className="check-email-card" aria-label="Verificacao de e-mail">
        <div className="check-email-logo" aria-hidden="true">
          L
        </div>

        <h1 className="check-email-title">Verifique seu e-mail</h1>
        <p className="check-email-body">
          Enviamos um link de confirmacao para <strong>{email || 'seu endereco de e-mail'}</strong>.
        </p>

        <button className="check-email-primary" type="button" onClick={openMailApp}>
          Abrir app de e-mail
        </button>

        <button className="check-email-ghost" type="button" onClick={() => navigate('/login')}>
          Ja confirmei. Voltar ao login
        </button>

        <div className="check-email-divider" />

        <button className="check-email-link-btn" type="button" onClick={handleResend} disabled={loading}>
          {loading
            ? 'Reenviando...'
            : sent
              ? 'E-mail reenviado! (confira o spam)'
              : 'Reenviar e-mail de confirmacao'}
        </button>

        {err ? <p className="check-email-message check-email-message-error">{err}</p> : null}
        {ok ? <p className="check-email-message check-email-message-ok">{ok}</p> : null}
        {configError ? <p className="check-email-message check-email-message-error">{configError}</p> : null}
      </section>
    </main>
  );
}
