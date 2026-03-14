import type { EmailOtpType } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getSupabaseConfigError, supabase } from './lib/supabase';
import './css/auth-callback.css';

type CallbackState = 'loading' | 'success' | 'error';

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<CallbackState>('loading');
  const [message, setMessage] = useState('Validando retorno de autenticacao...');

  useEffect(() => {
    let active = true;

    async function run() {
      if (!supabase) {
        setState('error');
        setMessage(getSupabaseConfigError());
        return;
      }

      const code = searchParams.get('code');
      const errorDescription = searchParams.get('error_description');
      const next = searchParams.get('next');
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const tokenHash = searchParams.get('token_hash') || hashParams.get('token_hash');
      const rawType = searchParams.get('type') || hashParams.get('type');
      const recoveryType = (rawType || 'signup') as EmailOtpType;
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');

      try {
        if (errorDescription) {
          throw new Error(decodeURIComponent(errorDescription));
        }

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (tokenHash) {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: recoveryType,
          });
          if (error) throw error;
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
        } else {
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (!session) {
            throw new Error('Nenhum token ou sessao valida foi encontrado no callback.');
          }
        }

        if (!active) return;

        const redirectTo = recoveryType === 'recovery' ? '/reset-password' : next || '/home';
        setState('success');
        setMessage('Sessao confirmada. Redirecionando...');
        window.setTimeout(() => navigate(redirectTo, { replace: true }), 900);
      } catch (error) {
        if (!active) return;
        setState('error');
        setMessage(error instanceof Error ? error.message : 'Nao foi possivel concluir a autenticacao.');
      }
    }

    run();

    return () => {
      active = false;
    };
  }, [navigate, searchParams]);

  return (
    <section className="auth-callback-page">
      <div className="auth-callback-page__card">
        <span
          className={`auth-callback-page__badge auth-callback-page__badge--${state}`}
        >
          {state === 'loading' ? 'Processando' : state === 'success' ? 'Sucesso' : 'Erro'}
        </span>
        <h2>Auth Callback</h2>
        <p>{message}</p>
        {state === 'error' ? (
          <Link className="auth-callback-page__link" to="/login">
            Voltar para login
          </Link>
        ) : null}
      </div>
    </section>
  );
}
