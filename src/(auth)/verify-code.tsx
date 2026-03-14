import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { verifyRecoveryCode } from '../lib/auth';
import { useSupabaseAuth } from '../providers/SupabaseAuthProvider';
import './css/verify-code.css';

export default function VerifyCode() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { configError } = useSupabaseAuth();
  const email = searchParams.get('email')?.trim() ?? '';

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleVerify() {
    setErr(null);

    if (!email) {
      setErr('E-mail nao informado.');
      return;
    }

    if (!code.trim() || code.trim().length < 6) {
      setErr('Digite o codigo de 6 digitos.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await verifyRecoveryCode(email, code.trim());

      if (error) {
        setErr(error.message || 'Codigo invalido ou expirado.');
        return;
      }

      navigate('/reset-password');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Nao foi possivel validar o codigo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="verify-code-page">
      <section className="verify-code-shell" aria-label="Verificacao de codigo">
        <div className="verify-code-logo" aria-hidden="true">
          L
        </div>

        <h1 className="verify-code-title">Verificar codigo</h1>
        <p className="verify-code-subtitle">
          Digite o codigo enviado para <strong>{email || 'seu e-mail'}</strong>.
        </p>

        <div className="verify-code-form">
          <input
            className="verify-code-input"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
          />

          {err ? <p className="verify-code-message verify-code-message-error">{err}</p> : null}
          {configError ? <p className="verify-code-message verify-code-message-error">{configError}</p> : null}

          <button className="verify-code-button" type="button" onClick={handleVerify} disabled={loading}>
            {loading ? 'Verificando...' : 'Verificar'}
          </button>

          <div className="verify-code-links">
            <Link className="verify-code-link" to={`/reset?email=${encodeURIComponent(email)}`}>
              Reenviar fluxo
            </Link>
            <button className="verify-code-link-btn" type="button" onClick={() => navigate(-1)}>
              Voltar
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
